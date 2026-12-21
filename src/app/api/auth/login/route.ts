import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbUser } from '@/lib/dbSeed';
import { encodeSessionToken, getSessionCookieOptions } from '@/lib/session';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import {
  sanitizeAvatarUrl,
  sanitizeEmail,
  sanitizePhone,
  sanitizeSingleLine,
} from '@/lib/sanitize';
import type { AuthSession, UserProfile, UserRole } from '@/types';

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`auth-login:${ip}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) {
    return rateLimitResponse(limit.resetInSeconds);
  }

  try {
    if (!process.env.CLERK_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Direct session minting is disabled. Use /api/auth.' },
        { status: 403 }
      );
    }

    const { userId } = await auth();
    const clerkUser = await currentUser();
    if (!userId || !clerkUser) {
      return NextResponse.json({ error: 'Valid Clerk authentication is required.' }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      user?: Partial<UserProfile>;
      session?: Partial<AuthSession>;
    };

    const primaryEmail =
      sanitizeEmail(clerkUser.primaryEmailAddress?.emailAddress) ||
      sanitizeEmail(body.user?.email) ||
      `${userId}@citizen.telangana.gov.in`;
    const primaryPhone =
      sanitizePhone(clerkUser.primaryPhoneNumber?.phoneNumber) ||
      sanitizePhone(body.user?.phone) ||
      '+91 90000 00000';
    const verifiedName =
      sanitizeSingleLine(
        clerkUser.fullName || clerkUser.firstName || body.user?.name || primaryEmail.split('@')[0],
        120
      ) || 'Verified Citizen';

    const publicMeta = (clerkUser.publicMetadata || {}) as {
      role?: string;
      district?: string;
      departmentId?: string;
      departmentName?: string;
      designation?: string;
      canSupervise?: boolean;
    };
    const validRoles: UserRole[] = ['citizen', 'officer', 'collector', 'state_admin', 'platform_admin'];
    const metadataRole = validRoles.includes(publicMeta.role as UserRole)
      ? (publicMeta.role as UserRole)
      : null;

    let authoritativeRole: UserRole = metadataRole || 'citizen';

    let persistedUser: UserProfile = {
      id: userId,
      name: verifiedName,
      email: primaryEmail,
      phone: primaryPhone,
      role: authoritativeRole,
      canSupervise: Boolean(publicMeta.canSupervise),
      district:
        sanitizeSingleLine(publicMeta.district || body.user?.district, 80) || 'Hyderabad',
      mandal: sanitizeSingleLine(body.user?.mandal, 80) || undefined,
      departmentId: sanitizeSingleLine(publicMeta.departmentId, 64) || undefined,
      departmentName: sanitizeSingleLine(publicMeta.departmentName, 160) || undefined,
      designation: sanitizeSingleLine(publicMeta.designation, 160) || undefined,
      avatar: sanitizeAvatarUrl(clerkUser.imageUrl),
      badge: authoritativeRole === 'citizen' ? 'Clerk Verified' : 'Verified Official',
      createdAt: new Date().toISOString(),
    };

    if (isDatabaseConfigured()) {
      await ensureDatabaseSeeded();
      const prisma = getPrisma();

      const existing = await prisma.user.findFirst({
        where: {
          OR: [{ id: userId }, { email: primaryEmail }],
        },
      });

      if (existing) {
        authoritativeRole = metadataRole || (existing.role as UserRole);
        const updated = await prisma.user.update({
          where: { id: existing.id },
          data: {
            name: existing.name || verifiedName,
            role: authoritativeRole,
            canSupervise:
              publicMeta.canSupervise !== undefined
                ? Boolean(publicMeta.canSupervise)
                : existing.canSupervise,
            district: sanitizeSingleLine(publicMeta.district, 80) || existing.district,
            departmentId:
              sanitizeSingleLine(publicMeta.departmentId, 64) || existing.departmentId,
            departmentName:
              sanitizeSingleLine(publicMeta.departmentName, 160) || existing.departmentName,
            designation:
              sanitizeSingleLine(publicMeta.designation, 160) || existing.designation,
            avatar: existing.avatar ?? sanitizeAvatarUrl(clerkUser.imageUrl) ?? null,
          },
        });
        persistedUser = mapDbUser(updated);
      } else {
        const created = await prisma.user.create({
          data: {
            id: userId,
            name: verifiedName,
            email: primaryEmail,
            phone: primaryPhone,
            role: authoritativeRole,
            canSupervise: Boolean(publicMeta.canSupervise),
            district: persistedUser.district,
            mandal: persistedUser.mandal ?? null,
            departmentId: persistedUser.departmentId ?? null,
            departmentName: persistedUser.departmentName ?? null,
            designation: persistedUser.designation ?? null,
            avatar: persistedUser.avatar ?? null,
            badge: persistedUser.badge ?? 'Clerk Verified',
            createdAt: new Date(),
          },
        });
        persistedUser = mapDbUser(created);
      }

      await prisma.auditLog.create({
        data: {
          id: `log-login-${Date.now()}`,
          timestamp: new Date(),
          actorId: persistedUser.id,
          actorName: persistedUser.name,
          actorRole: authoritativeRole,
          action: 'USER_AUTHENTICATED',
          entityId: persistedUser.id,
          details: 'Session started via verified Clerk authentication.',
          severity: 'info',
        },
      });
    }

    const session: AuthSession = {
      userId: persistedUser.id,
      role: authoritativeRole,
      identifier: primaryEmail || primaryPhone,
      method: primaryPhone && !primaryEmail ? 'phone' : 'email',
      authMode: 'otp',
      loggedInAt: new Date().toISOString(),
    };

    const token = encodeSessionToken(session);
    const response = NextResponse.json({
      success: true,
      user: persistedUser,
      session,
    });
    response.cookies.set(getSessionCookieOptions().name, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
