import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbUser } from '@/lib/dbSeed';
import type { UserProfile } from '@/types';

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<UserProfile>;
    if (!body?.id || !body?.name?.trim()) {
      return NextResponse.json(
        { error: 'User ID and full name are required.' },
        { status: 400 }
      );
    }

    const sanitized: UserProfile = {
      id: body.id,
      name: body.name.trim(),
      email: body.email?.trim() || `${body.id}@citizen.telangana.gov.in`,
      phone: body.phone?.trim() || '+91 90000 00000',
      role: body.role || 'citizen',
      canSupervise: Boolean(body.canSupervise),
      district: body.district?.trim() || 'Hyderabad',
      mandal: body.mandal?.trim() || undefined,
      departmentId: body.departmentId,
      departmentName: body.departmentName,
      designation: body.designation,
      avatar: body.avatar?.trim() || undefined,
      badge: body.badge?.trim() || undefined,
      createdAt: body.createdAt || new Date().toISOString(),
    };

    if (!isDatabaseConfigured()) {
      return NextResponse.json({ configured: false, user: sanitized }, { status: 200 });
    }

    await ensureDatabaseSeeded();
    const prisma = getPrisma();

    const existingWithEmail = await prisma.user.findFirst({
      where: {
        email: sanitized.email,
        NOT: { id: sanitized.id },
      },
      select: { id: true },
    });

    if (existingWithEmail) {
      return NextResponse.json(
        { error: 'This email address is already registered to another account.' },
        { status: 409 }
      );
    }

    const updated = await prisma.user.upsert({
      where: { id: sanitized.id },
      update: {
        name: sanitized.name,
        email: sanitized.email,
        phone: sanitized.phone,
        district: sanitized.district,
        mandal: sanitized.mandal ?? null,
        avatar: sanitized.avatar ?? null,
        badge: sanitized.badge ?? null,
      },
      create: {
        id: sanitized.id,
        name: sanitized.name,
        email: sanitized.email,
        phone: sanitized.phone,
        role: sanitized.role,
        canSupervise: Boolean(sanitized.canSupervise),
        district: sanitized.district,
        mandal: sanitized.mandal ?? null,
        departmentId: sanitized.departmentId ?? null,
        departmentName: sanitized.departmentName ?? null,
        designation: sanitized.designation ?? null,
        avatar: sanitized.avatar ?? null,
        badge: sanitized.badge ?? null,
        createdAt: new Date(sanitized.createdAt),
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
        ipAddress: '127.0.0.1 (Verified Session)',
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
