import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbUser } from '@/lib/dbSeed';
import { encodeSessionToken, getSessionCookieOptions } from '@/lib/session';
import type { AuthSession, UserProfile } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      user: UserProfile;
      session: AuthSession;
    };

    if (!body?.user?.id || !body?.session?.role) {
      return NextResponse.json({ error: 'Invalid login payload' }, { status: 400 });
    }

    let persistedUser = body.user;

    if (isDatabaseConfigured()) {
      await ensureDatabaseSeeded();
      const prisma = getPrisma();

      const upserted = await prisma.user.upsert({
        where: { id: body.user.id },
        update: {
          name: body.user.name,
          phone: body.user.phone,
          role: body.user.role,
          district: body.user.district,
          mandal: body.user.mandal ?? null,
        },
        create: {
          id: body.user.id,
          name: body.user.name,
          email: body.user.email,
          phone: body.user.phone,
          role: body.user.role,
          canSupervise: Boolean(body.user.canSupervise),
          district: body.user.district,
          mandal: body.user.mandal ?? null,
          departmentId: body.user.departmentId ?? null,
          departmentName: body.user.departmentName ?? null,
          designation: body.user.designation ?? null,
          avatar: body.user.avatar ?? null,
          badge: body.user.badge ?? null,
          createdAt: new Date(body.user.createdAt || Date.now()),
        },
      });

      await prisma.auditLog.create({
        data: {
          id: `log-login-${Date.now()}`,
          timestamp: new Date(),
          actorId: upserted.id,
          actorName: upserted.name,
          actorRole: upserted.role,
          action: 'USER_AUTHENTICATED',
          entityId: upserted.id,
          details: `Session started via ${body.session.method}/${body.session.authMode}`,
          severity: 'info',
        },
      });

      persistedUser = mapDbUser(upserted);
    }

    const token = encodeSessionToken(body.session);
    const response = NextResponse.json({
      success: true,
      user: persistedUser,
      session: body.session,
    });
    response.cookies.set(getSessionCookieOptions().name, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
