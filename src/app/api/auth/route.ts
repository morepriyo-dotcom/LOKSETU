import { NextRequest, NextResponse } from 'next/server';
import { initialUsers } from '@/data/mockData';
import {
  detectIdentifierType,
  findUserByIdentifier,
  getDashboardPathForRole,
  verifyDemoPasscode,
} from '@/lib/auth';
import { UserRole } from '@/types';

const SESSION_COOKIE_NAME = 'loksetu_session';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      action = 'login',
      identifier = '',
      passcode = '',
      otp = '',
      expectedOtp = '',
      authMode = 'password',
      requiredRole,
      citizenName,
    } = body as {
      action?: 'login' | 'send_otp' | 'logout';
      identifier?: string;
      passcode?: string;
      otp?: string;
      expectedOtp?: string;
      authMode?: 'password' | 'otp';
      requiredRole?: UserRole;
      citizenName?: string;
    };

    if (action === 'logout') {
      const res = NextResponse.json({ success: true });
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }

    const idType = detectIdentifierType(identifier);
    if (idType === 'invalid') {
      return NextResponse.json(
        { error: 'Enter a valid email address or mobile number.' },
        { status: 400 }
      );
    }

    if (action === 'send_otp') {
      const demoOtp = '482910';
      return NextResponse.json({
        success: true,
        method: idType,
        demoOtp,
        message: `Verification code sent to ${identifier.trim()} (Demo OTP: ${demoOtp}).`,
      });
    }

    let matchedUser = findUserByIdentifier(initialUsers, identifier, requiredRole);

    // Allow any valid email or phone to authenticate into Citizen Portal
    if (!matchedUser && (!requiredRole || requiredRole === 'citizen')) {
      const isOfficialIdentifier = findUserByIdentifier(initialUsers, identifier);
      if (!isOfficialIdentifier) {
        const cleanIdentifier = identifier.trim();
        matchedUser = {
          id: `usr-citizen-${Date.now()}`,
          name: citizenName?.trim() || (idType === 'email' ? cleanIdentifier.split('@')[0] : 'Verified Citizen'),
          email: idType === 'email' ? cleanIdentifier : `${cleanIdentifier.replace(/\D/g, '')}@citizen.loksetu.in`,
          phone: idType === 'phone' ? cleanIdentifier : '+91 90000 00000',
          role: 'citizen',
          district: 'Hyderabad',
          mandal: 'Serilingampally',
          badge: 'Authenticated Citizen',
          createdAt: new Date().toISOString(),
        };
      }
    }

    if (!matchedUser) {
      return NextResponse.json(
        {
          error: requiredRole
            ? `No authorized ${requiredRole.replace('_', ' ')} account matches that email or phone number.`
            : 'No matching account found for that email or phone number.',
        },
        { status: 401 }
      );
    }

    if (authMode === 'otp') {
      const cleanOtp = otp.trim();
      const validOtp = cleanOtp === '123456' || cleanOtp === '482910' || (expectedOtp && cleanOtp === expectedOtp);
      if (!validOtp) {
        return NextResponse.json(
          { error: 'Invalid OTP code. Please enter the 6-digit verification code sent to you.' },
          { status: 401 }
        );
      }
    } else if (!verifyDemoPasscode(matchedUser.role, passcode)) {
      return NextResponse.json(
        { error: 'Incorrect access passcode. Use the portal demo passcode or switch to OTP.' },
        { status: 401 }
      );
    }

    const sessionPayload = {
      userId: matchedUser.id,
      role: matchedUser.role,
      identifier: identifier.trim(),
      method: idType,
      authMode,
      loggedInAt: new Date().toISOString(),
    };

    const res = NextResponse.json({
      success: true,
      user: matchedUser,
      session: sessionPayload,
      redirectTo: getDashboardPathForRole(matchedUser.role),
    });

    res.cookies.set(SESSION_COOKIE_NAME, JSON.stringify(sessionPayload), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return res;
  } catch {
    return NextResponse.json({ error: 'Authentication request failed.' }, { status: 400 });
  }
}
