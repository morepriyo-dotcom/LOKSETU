import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded } from '@/lib/dbSeed';
import {
  requireActorRole,
  requireAuthenticatedActor,
  resolveAuthoritativeActorName,
} from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import { sanitizeSingleLine } from '@/lib/sanitize';
import type { UserRole } from '@/types';

const REQUESTABLE_ROLES: UserRole[] = ['officer', 'collector', 'state_admin'];

export async function GET() {
  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false, requests: [] });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const { actor } = authResult;
    const isReviewer = actor.role === 'platform_admin' || actor.role === 'state_admin';

    const rows = await prisma.roleRequest.findMany({
      where: isReviewer ? undefined : { userId: actor.userId },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({
      configured: true,
      requests: rows.map((r) => ({
        ...r,
        reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : undefined,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('GET /api/role-requests error:', error);
    return NextResponse.json({ error: 'Failed to load role requests' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(`role-req-post:${getClientIp(request)}`, {
    limit: 10,
    windowMs: 60_000,
  });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database is not configured' }, { status: 503 });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const { actor } = authResult;

    const body = (await request.json()) as {
      requestedRole?: string;
      employeeId?: string;
      departmentId?: string;
      departmentName?: string;
      district?: string;
      designation?: string;
    };

    const requestedRole = sanitizeSingleLine(body.requestedRole, 32) as UserRole;
    const employeeId = sanitizeSingleLine(body.employeeId, 64);
    const district = sanitizeSingleLine(body.district, 80);
    const designation = sanitizeSingleLine(body.designation, 120);
    const departmentId = sanitizeSingleLine(body.departmentId, 64) || null;
    const departmentName = sanitizeSingleLine(body.departmentName, 160) || null;

    if (!REQUESTABLE_ROLES.includes(requestedRole) || !employeeId || !district || !designation) {
      return NextResponse.json(
        { error: 'Requested role, employee ID, district, and designation are required.' },
        { status: 400 }
      );
    }

    const existingPending = await prisma.roleRequest.findFirst({
      where: { userId: actor.userId, status: 'pending' },
    });
    if (existingPending) {
      return NextResponse.json(
        { error: 'You already have a pending official verification request.' },
        { status: 409 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: actor.userId },
      select: { name: true, email: true },
    });
    const actorName = dbUser?.name || (await resolveAuthoritativeActorName(actor));
    const actorEmail = dbUser?.email || `${actor.userId}@citizen.telangana.gov.in`;

    const created = await prisma.roleRequest.create({
      data: {
        id: `rolereq-${Date.now()}`,
        userId: actor.userId,
        name: actorName,
        email: actorEmail,
        requestedRole,
        employeeId,
        departmentId,
        departmentName,
        district,
        designation,
        status: 'pending',
      },
    });

    await prisma.auditLog.create({
      data: {
        id: `log-rolereq-${Date.now()}`,
        timestamp: new Date(),
        actorId: actor.userId,
        actorName,
        actorRole: actor.role,
        action: 'ROLE_REQUEST_SUBMITTED',
        entityType: 'user',
        entityId: actor.userId,
        details: `Requested ${requestedRole} access (Employee ID: ${employeeId}, District: ${district}).`,
        ipAddress: getClientIp(request),
        severity: 'info',
      },
    });

    return NextResponse.json({
      configured: true,
      request: {
        ...created,
        createdAt: created.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('POST /api/role-requests error:', error);
    return NextResponse.json({ error: 'Failed to submit role request' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const limit = await checkRateLimit(`role-req-patch:${getClientIp(request)}`, {
    limit: 20,
    windowMs: 60_000,
  });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireActorRole(['platform_admin', 'state_admin']);
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database is not configured' }, { status: 503 });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const { actor } = authResult;

    const body = (await request.json()) as {
      id?: string;
      decision?: 'approve' | 'reject';
      reviewNote?: string;
    };

    const requestId = sanitizeSingleLine(body.id, 128);
    const decision = body.decision;
    const reviewNote = sanitizeSingleLine(body.reviewNote, 240) || undefined;

    if (!requestId || (decision !== 'approve' && decision !== 'reject')) {
      return NextResponse.json({ error: 'Invalid request ID or decision.' }, { status: 400 });
    }

    const existing = await prisma.roleRequest.findUnique({ where: { id: requestId } });
    if (!existing) {
      return NextResponse.json({ error: 'Role request not found.' }, { status: 404 });
    }
    if (existing.status !== 'pending') {
      return NextResponse.json({ error: 'Role request has already been reviewed.' }, { status: 409 });
    }

    if (actor.role === 'state_admin' && existing.requestedRole === 'state_admin') {
      return NextResponse.json(
        { error: 'Only Platform Admin can approve State Admin privileges.' },
        { status: 403 }
      );
    }

    const reviewerName = await resolveAuthoritativeActorName(actor);
    const now = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const reqRow = await tx.roleRequest.update({
        where: { id: requestId },
        data: {
          status: decision === 'approve' ? 'approved' : 'rejected',
          reviewNote: reviewNote ?? null,
          reviewedBy: reviewerName,
          reviewedAt: now,
        },
      });

      if (decision === 'approve') {
        await tx.user.update({
          where: { id: existing.userId },
          data: {
            role: existing.requestedRole,
            canSupervise: existing.requestedRole === 'officer',
            district: existing.district,
            departmentId: existing.departmentId,
            departmentName: existing.departmentName,
            designation: existing.designation,
            badge: 'Verified Official',
          },
        });
      }

      await tx.auditLog.create({
        data: {
          id: `log-role-${Date.now()}`,
          timestamp: now,
          actorId: actor.userId,
          actorName: reviewerName,
          actorRole: actor.role,
          action: decision === 'approve' ? 'ROLE_REQUEST_APPROVED' : 'ROLE_REQUEST_REJECTED',
          entityType: 'user',
          entityId: existing.userId,
          details: `${decision === 'approve' ? 'Approved' : 'Rejected'} ${existing.requestedRole} request for ${existing.email} (${existing.employeeId}).`,
          ipAddress: getClientIp(request),
          severity: decision === 'approve' ? 'warning' : 'info',
        },
      });

      await tx.notification.create({
        data: {
          id: `notif-role-${Date.now()}`,
          recipientId: existing.userId,
          recipientRole: decision === 'approve' ? existing.requestedRole : 'citizen',
          title:
            decision === 'approve'
              ? `Official Access Approved (${existing.requestedRole.replace('_', ' ').toUpperCase()})`
              : 'Official Access Request Declined',
          message:
            decision === 'approve'
              ? `Your ${existing.designation} role for ${existing.district} has been verified. Sign out and back in to refresh your workspace.`
              : reviewNote || 'Your official access request could not be verified.',
          type: decision === 'approve' ? 'success' : 'alert',
          read: false,
          createdAt: now,
          link: '/dashboard',
        },
      });

      return reqRow;
    });

    if (
      decision === 'approve' &&
      process.env.CLERK_SECRET_KEY &&
      existing.userId.startsWith('user_')
    ) {
      await fetch(`https://api.clerk.com/v1/users/${existing.userId}/metadata`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          public_metadata: {
            role: existing.requestedRole,
            district: existing.district,
            departmentId: existing.departmentId,
            departmentName: existing.departmentName,
            designation: existing.designation,
            canSupervise: existing.requestedRole === 'officer',
          },
        }),
      }).catch((err) => console.warn('Clerk metadata sync warning:', err));
    }

    return NextResponse.json({
      configured: true,
      request: {
        ...updated,
        reviewedAt: updated.reviewedAt ? updated.reviewedAt.toISOString() : undefined,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('PATCH /api/role-requests error:', error);
    return NextResponse.json({ error: 'Failed to process role request' }, { status: 500 });
  }
}
