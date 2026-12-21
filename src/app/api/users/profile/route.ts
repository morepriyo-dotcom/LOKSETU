import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbUser } from '@/lib/dbSeed';
import { requireAuthenticatedActor } from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import {
  sanitizeAvatarUrl,
  sanitizeEmail,
  sanitizePhone,
  sanitizeSingleLine,
} from '@/lib/sanitize';
import type { UserProfile } from '@/types';

export async function PATCH(request: NextRequest) {
  const limit = await checkRateLimit(`profile:${getClientIp(request)}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  try {
    const body = (await request.json()) as Partial<UserProfile>;
    const targetUserId = sanitizeSingleLine(body?.id, 128) || authResult.actor.userId;

    if (targetUserId !== authResult.actor.userId && authResult.actor.role !== 'platform_admin') {
      return NextResponse.json(
        { error: 'Forbidden: you can only update your own profile.' },
        { status: 403 }
      );
    }

    const cleanName = sanitizeSingleLine(body?.name, 120);
    if (!cleanName) {
      return NextResponse.json(
        { error: 'User ID and full name are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = sanitizeEmail(body?.email) || `${targetUserId}@citizen.telangana.gov.in`;
    const cleanPhone = sanitizePhone(body?.phone) || '+91 90000 00000';
    const cleanDistrict = sanitizeSingleLine(body?.district, 80) || 'Hyderabad';
    const cleanMandal = sanitizeSingleLine(body?.mandal, 80) || undefined;
    const cleanAvatar = sanitizeAvatarUrl(body?.avatar);
    const cleanBadge = sanitizeSingleLine(body?.badge, 60) || undefined;

    const sanitized: UserProfile = {
      id: targetUserId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: authResult.actor.role,
      district: cleanDistrict,
      mandal: cleanMandal,
      avatar: cleanAvatar,
      badge: cleanBadge,
      createdAt: new Date().toISOString(),
    };

    if (!isDatabaseConfigured()) {
      return NextResponse.json({ configured: false, user: sanitized }, { status: 200 });
    }

    await ensureDatabaseSeeded();
    const prisma = getPrisma();

    const existingWithEmail = await prisma.user.findFirst({
      where: {
        email: cleanEmail,
        NOT: { id: targetUserId },
      },
      select: { id: true },
    });

    if (existingWithEmail) {
      return NextResponse.json(
        { error: 'This email address is already registered to another account.' },
        { status: 409 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { role: true, canSupervise: true },
    });

    const preservedRole = existingUser?.role || authResult.actor.role;

    const updated = await prisma.user.upsert({
      where: { id: targetUserId },
      update: {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        district: cleanDistrict,
        mandal: cleanMandal ?? null,
        avatar: cleanAvatar ?? null,
        badge: cleanBadge ?? null,
      },
      create: {
        id: targetUserId,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: preservedRole,
        canSupervise: Boolean(existingUser?.canSupervise),
        district: cleanDistrict,
        mandal: cleanMandal ?? null,
        avatar: cleanAvatar ?? null,
        badge: cleanBadge ?? null,
        createdAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        id: `log-profile-${Date.now()}`,
        timestamp: new Date(),
        actorId: updated.id,
        actorName: updated.name,
        actorRole: updated.role,
        action: 'PROFILE_UPDATED',
        entityType: 'user',
        entityId: updated.id,
        details: `Updated citizen profile (${updated.district}${updated.mandal ? `, ${updated.mandal}` : ''}).`,
        ipAddress: getClientIp(request),
        severity: 'info',
      },
    });

    return NextResponse.json({
      configured: true,
      user: mapDbUser(updated),
    });
  } catch (error) {
    console.error('Failed to update user profile:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
