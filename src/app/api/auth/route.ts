import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbUser } from '@/lib/dbSeed';
import { detectIdentifierType, getDashboardPathForRole } from '@/lib/auth';
import {
  generateOtpCode,
  hashOtp,
  hashPassword,
  normalizeIdentifier,
  verifyOtpHash,
  verifyPassword,
} from '@/lib/cryptoAuth';
import { deliverOtp } from '@/lib/otpDelivery';
import {
  encodeSessionToken,
  getServerSession,
  getSessionCookieOptions,
} from '@/lib/session';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import { sanitizeSingleLine } from '@/lib/sanitize';
import type { AuthSession, UserRole } from '@/types';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_COOLDOWN_MS = 30 * 1000; // 30 seconds
const OTP_MAX_ATTEMPTS = 5;

export async function GET() {
  const session = await getServerSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    session,
  });
}

async function findDbUserByIdentifier(identifier: string, requiredRole?: UserRole) {
  const prisma = getPrisma();
  const idType = detectIdentifierType(identifier);
  if (idType === 'invalid') return null;

  const trimmed = identifier.trim().toLowerCase();
  const digits = identifier.replace(/\D/g, '').slice(-10);

  const users = await prisma.user.findMany({
    where: requiredRole ? { role: requiredRole } : undefined,
  });

  return (
    users.find((u) => {
      const emailMatch = u.email.toLowerCase() === trimmed;
      const phoneDigits = u.phone.replace(/\D/g, '').slice(-10);
      const phoneMatch = digits.length === 10 && phoneDigits === digits;
      return emailMatch || phoneMatch;
    }) ?? null
  );
}

export async function POST(req: NextRequest) {
  const limit = await checkRateLimit(`auth:${getClientIp(req)}`, { limit: 15, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  try {
    const body = (await req.json()) as {
      action?: 'login' | 'register' | 'send_otp' | 'logout';
      identifier?: string;
      passcode?: string;
      otp?: string;
      authMode?: 'password' | 'otp';
      requiredRole?: UserRole;
      citizenName?: string;
    };
    if (body.citizenName) {
      body.citizenName = sanitizeSingleLine(body.citizenName, 120);
    }

    const action = body.action || 'login';

    if (action === 'logout') {
      const cookieOpts = getSessionCookieOptions();
      const res = NextResponse.json({ success: true });
      res.cookies.set(cookieOpts.name, '', { ...cookieOpts, maxAge: 0 });
      return res;
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: 'PostgreSQL database is not configured. Set DATABASE_URL in .env and run npx prisma db push.' },
        { status: 503 }
      );
    }

    await ensureDatabaseSeeded();
    const prisma = getPrisma();

    const identifier = (body.identifier || '').trim();
    const idType = detectIdentifierType(identifier);
    if (idType === 'invalid') {
      return NextResponse.json(
        { error: 'Enter a valid email address or 10-digit mobile number.' },
        { status: 400 }
      );
    }

    const normalizedId = normalizeIdentifier(identifier, idType);

    if (action === 'send_otp') {
      if (body.requiredRole && body.requiredRole !== 'citizen') {
        const official = await findDbUserByIdentifier(identifier, body.requiredRole);
        if (!official) {
          return NextResponse.json(
            {
              error: `No authorized ${body.requiredRole.replace('_', ' ')} account matches that email or phone number.`,
            },
            { status: 404 }
          );
        }
      }

      const recentOtp = await prisma.otpVerification.findFirst({
        where: {
          identifier: normalizedId,
          createdAt: { gt: new Date(Date.now() - OTP_COOLDOWN_MS) },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (recentOtp) {
        return NextResponse.json(
          { error: 'Please wait 30 seconds before requesting another OTP.' },
          { status: 429 }
        );
      }

      const code = generateOtpCode();
      const record = await prisma.otpVerification.create({
        data: {
          identifier: normalizedId,
          channel: idType,
          codeHash: hashOtp(normalizedId, code),
          role: body.requiredRole ?? null,
          expiresAt: new Date(Date.now() + OTP_TTL_MS),
        },
      });

      const delivery = await deliverOtp({
        channel: idType,
        to: normalizedId,
        code,
      });

      if (!delivery.delivered) {
        await prisma.otpVerification.delete({ where: { id: record.id } });
        return NextResponse.json(
          { error: delivery.error || 'OTP delivery service is not configured.' },
          { status: 503 }
        );
      }

      return NextResponse.json({
        success: true,
        method: idType,
        provider: delivery.provider,
        message: `An official 6-digit verification OTP has been sent to ${normalizedId}.`,
      });
    }

    if (action === 'register') {
      if (body.requiredRole && body.requiredRole !== 'citizen') {
        return NextResponse.json(
          { error: 'Self-registration is only available for Citizen accounts.' },
          { status: 403 }
        );
      }

      const password = (body.passcode || '').trim();
      if (password.length < 8) {
        return NextResponse.json(
          { error: 'Password must be at least 8 characters long.' },
          { status: 400 }
        );
      }

      const existing = await findDbUserByIdentifier(identifier);
      if (existing) {
        return NextResponse.json(
          { error: 'An account with this email or phone number already exists. Please sign in.' },
          { status: 409 }
        );
      }

      const displayName =
        body.citizenName?.trim() ||
        (idType === 'email' ? identifier.split('@')[0] : 'Verified Citizen');

      const createdUser = await prisma.user.create({
        data: {
          id: `usr-citizen-${Date.now()}`,
          name: displayName,
          email: idType === 'email' ? normalizedId : `${normalizedId.replace(/\D/g, '')}@citizen.telangana.gov.in`,
          phone: idType === 'phone' ? normalizedId : '+91 90000 00000',
          role: 'citizen',
          passwordHash: hashPassword(password),
          district: 'Hyderabad',
          mandal: 'Serilingampally',
          badge: 'Registered Citizen',
        },
      });

      const sessionPayload: AuthSession = {
        userId: createdUser.id,
        role: 'citizen',
        identifier: normalizedId,
        method: idType,
        authMode: 'password',
        loggedInAt: new Date().toISOString(),
      };

      const mapped = mapDbUser(createdUser);
      const token = encodeSessionToken(sessionPayload);
      const cookieOpts = getSessionCookieOptions();
      const res = NextResponse.json({
        success: true,
        user: mapped,
        session: sessionPayload,
        redirectTo: getDashboardPathForRole('citizen'),
      });
      res.cookies.set(cookieOpts.name, token, cookieOpts);
      return res;
    }

    // action === 'login'
    const authMode = body.authMode === 'otp' ? 'otp' : 'password';
    let dbUser = await findDbUserByIdentifier(identifier, body.requiredRole);

    if (authMode === 'otp') {
      const cleanOtp = (body.otp || '').trim();
      if (!/^\d{6}$/.test(cleanOtp)) {
        return NextResponse.json({ error: 'Enter the 6-digit verification OTP.' }, { status: 400 });
      }

      const otpRecord = await prisma.otpVerification.findFirst({
        where: {
          identifier: normalizedId,
          consumedAt: null,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (!otpRecord) {
        return NextResponse.json(
          { error: 'OTP expired or not found. Please request a new verification code.' },
          { status: 401 }
        );
      }

      if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        return NextResponse.json(
          { error: 'Maximum OTP verification attempts exceeded. Request a new code.' },
          { status: 429 }
        );
      }

      const validOtp = verifyOtpHash(normalizedId, cleanOtp, otpRecord.codeHash);
      if (!validOtp) {
        await prisma.otpVerification.update({
          where: { id: otpRecord.id },
          data: { attempts: otpRecord.attempts + 1 },
        });
        return NextResponse.json({ error: 'Invalid verification OTP.' }, { status: 401 });
      }

      await prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { consumedAt: new Date() },
      });

      // Auto-provision verified citizen account on first OTP login
      if (!dbUser && (!body.requiredRole || body.requiredRole === 'citizen')) {
        const anyRoleMatch = await findDbUserByIdentifier(identifier);
        if (anyRoleMatch) {
          return NextResponse.json(
            { error: 'This identifier belongs to an official account. Use the matching portal.' },
            { status: 403 }
          );
        }

        dbUser = await prisma.user.create({
          data: {
            id: `usr-citizen-${Date.now()}`,
            name:
              body.citizenName?.trim() ||
              (idType === 'email' ? identifier.split('@')[0] : 'Verified Citizen'),
            email: idType === 'email' ? normalizedId : `${normalizedId.replace(/\D/g, '')}@citizen.telangana.gov.in`,
            phone: idType === 'phone' ? normalizedId : '+91 90000 00000',
            role: 'citizen',
            district: 'Hyderabad',
            mandal: 'Serilingampally',
            badge: 'OTP Verified Citizen',
          },
        });
      }
    } else {
      const password = (body.passcode || '').trim();
      if (!dbUser) {
        return NextResponse.json(
          {
            error: body.requiredRole
              ? `No authorized ${body.requiredRole.replace('_', ' ')} account found for that email or phone.`
              : 'No account found for that email or phone. Citizens can register or sign in with OTP.',
          },
          { status: 401 }
        );
      }

      if (!dbUser.passwordHash) {
        return NextResponse.json(
          { error: 'Password login is not enabled for this account yet. Please sign in with Official OTP.' },
          { status: 401 }
        );
      }

      if (!verifyPassword(password, dbUser.passwordHash)) {
        return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
      }
    }

    if (!dbUser) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 401 });
    }

    const mappedUser = mapDbUser(dbUser);
    const sessionPayload: AuthSession = {
      userId: mappedUser.id,
      role: mappedUser.role,
      identifier: normalizedId,
      method: idType,
      authMode,
      loggedInAt: new Date().toISOString(),
    };

    await prisma.auditLog.create({
      data: {
        id: `log-auth-${Date.now()}`,
        timestamp: new Date(),
        actorId: mappedUser.id,
        actorName: mappedUser.name,
        actorRole: mappedUser.role,
        action: 'USER_AUTHENTICATED',
        entityType: 'user',
        entityId: mappedUser.id,
        details: `Authenticated via ${idType}/${authMode}`,
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
        severity: 'info',
      },
    });

    const token = encodeSessionToken(sessionPayload);
    const cookieOpts = getSessionCookieOptions();
    const res = NextResponse.json({
      success: true,
      user: mappedUser,
      session: sessionPayload,
      redirectTo: getDashboardPathForRole(mappedUser.role),
    });
    res.cookies.set(cookieOpts.name, token, cookieOpts);
    return res;
  } catch (error) {
    console.error('Auth API error:', error);
    return NextResponse.json({ error: 'Authentication request failed.' }, { status: 500 });
  }
}
