import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbComplaint } from '@/lib/dbSeed';
import {
  getAuthenticatedActor,
  isOfficialRole,
  redactComplaintForActor,
  requireAuthenticatedActor,
  resolveAuthoritativeActorName,
} from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import { sanitizeMultiline } from '@/lib/sanitize';
import { invalidateCacheKeys } from '@/lib/redisCache';
import type { ActionHistoryEntry, CitizenFeedback, ComplaintStatus, UserRole } from '@/types';

type PatchPayload =
  | {
      action: 'status';
      newStatus: ComplaintStatus;
      note?: string;
      evidenceUrls?: string[];
      isInternal?: boolean;
      actorId: string;
      actorName: string;
      actorRole: UserRole;
    }
  | {
      action: 'assign';
      officerId: string;
      officerName: string;
      actorId: string;
      actorName: string;
      actorRole: UserRole;
    }
  | {
      action: 'escalate';
      level: 1 | 2;
      reason: string;
      actorId: string;
      actorName: string;
      actorRole: UserRole;
    }
  | {
      action: 'reopen';
      reason: string;
      actorId: string;
      actorName: string;
      actorRole: UserRole;
    }
  | {
      action: 'feedback';
      feedback: CitizenFeedback;
      actorId: string;
      actorName: string;
      actorRole: UserRole;
    };

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const { id } = await context.params;
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const [row, actor] = await Promise.all([
      prisma.complaint.findFirst({
        where: { id: { equals: id, mode: 'insensitive' } },
      }),
      getAuthenticatedActor(),
    ]);

    if (!row) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    const safeComplaint = redactComplaintForActor(mapDbComplaint(row), actor);

    return NextResponse.json({ configured: true, complaint: safeComplaint });
  } catch (error) {
    console.error('GET /api/complaints/[id] error:', error);
    return NextResponse.json({ error: 'Failed to load complaint' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const limit = await checkRateLimit(`complaints-patch:${getClientIp(request)}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const { id } = await context.params;
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const existing = await prisma.complaint.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    const body = (await request.json()) as PatchPayload;
    const { actor } = authResult;

    if (body.action === 'reopen' || body.action === 'feedback') {
      if (existing.citizenId !== actor.userId && actor.role !== 'platform_admin') {
        return NextResponse.json({ error: 'Forbidden: only the submitting citizen can perform this action.' }, { status: 403 });
      }
      if (body.action === 'reopen') {
        body.reason = sanitizeMultiline(body.reason, 1000);
      }
      if (body.action === 'feedback' && body.feedback?.comment) {
        body.feedback.comment = sanitizeMultiline(body.feedback.comment, 1000);
      }
    } else if (body.action === 'status' || body.action === 'assign' || body.action === 'escalate') {
      if (!isOfficialRole(actor.role)) {
        return NextResponse.json({ error: 'Forbidden: official role required.' }, { status: 403 });
      }
      if (body.action === 'status' && body.note) {
        body.note = sanitizeMultiline(body.note, 2000);
      }
      if (body.action === 'escalate') {
        body.reason = sanitizeMultiline(body.reason, 1000);
      }
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const authoritativeActorName = await resolveAuthoritativeActorName(actor);
    const authoritativeActorId = actor.userId;
    const authoritativeActorRole = actor.role;

    const now = new Date();
    const history = (existing.actionHistory as unknown as ActionHistoryEntry[]) || [];

    const updated = await prisma.$transaction(async (tx) => {
      if (body.action === 'status') {
        const entry: ActionHistoryEntry = {
          id: `act-${Date.now()}`,
          timestamp: now.toISOString(),
          actorId: authoritativeActorId,
          actorName: authoritativeActorName,
          actorRole: authoritativeActorRole,
          action: `Status Changed to ${body.newStatus.toUpperCase()}`,
          note: body.note,
          isInternal: body.isInternal,
          attachments: body.evidenceUrls,
        };

        const row = await tx.complaint.update({
          where: { id },
          data: {
            status: body.newStatus,
            acknowledgedAt:
              body.newStatus === 'acknowledged' && !existing.acknowledgedAt
                ? now
                : existing.acknowledgedAt,
            resolvedAt: body.newStatus === 'resolved' ? now : existing.resolvedAt,
            closedAt: body.newStatus === 'closed' ? now : existing.closedAt,
            actionHistory: [...history, entry] as unknown as Prisma.InputJsonValue,
            resolutionEvidence:
              body.newStatus === 'resolved'
                ? ({
                    summary: body.note || 'Issue resolved and verified on site.',
                    resolvedBy: authoritativeActorName,
                    completedAt: now.toISOString(),
                    evidenceUrls: body.evidenceUrls || [],
                  } as unknown as Prisma.InputJsonValue)
                : ((existing.resolutionEvidence as Prisma.InputJsonValue) ?? undefined),
          },
        });

        await tx.auditLog.create({
          data: {
            id: `log-${Date.now()}`,
            timestamp: now,
            actorId: authoritativeActorId,
            actorName: authoritativeActorName,
            actorRole: authoritativeActorRole,
            action: 'STATUS_UPDATED',
            entityId: id,
            details: `Changed status of ${id} to ${body.newStatus}`,
            severity: 'info',
          },
        });

        if (body.newStatus === 'resolved') {
          await tx.notification.create({
            data: {
              id: `notif-${Date.now()}`,
              recipientId: existing.citizenId,
              recipientRole: 'citizen',
              title: `Grievance Resolved: ${id}`,
              message: 'Field officer has uploaded resolution proof. Please inspect and verify.',
              type: 'success',
              read: false,
              createdAt: now,
              link: `/complaints/${id}`,
            },
          });
        }

        return row;
      }

      if (body.action === 'assign') {
        const entry: ActionHistoryEntry = {
          id: `act-${Date.now()}`,
          timestamp: now.toISOString(),
          actorId: authoritativeActorId,
          actorName: authoritativeActorName,
          actorRole: authoritativeActorRole,
          action: 'Officer Reassigned',
          note: `Reassigned to ${body.officerName}`,
        };

        const row = await tx.complaint.update({
          where: { id },
          data: {
            assignedOfficerId: body.officerId,
            assignedOfficerName: body.officerName,
            status: 'assigned',
            actionHistory: [...history, entry] as unknown as Prisma.InputJsonValue,
          },
        });

        await tx.notification.create({
          data: {
            id: `notif-${Date.now()}`,
            recipientId: body.officerId,
            recipientRole: 'officer',
            title: `Assigned Case ${id}`,
            message: `${authoritativeActorName} reassigned ${id} to your workbench.`,
            type: 'info',
            read: false,
            createdAt: now,
            link: `/complaints/${id}`,
          },
        });

        return row;
      }

      if (body.action === 'escalate') {
        const entry: ActionHistoryEntry = {
          id: `act-${Date.now()}`,
          timestamp: now.toISOString(),
          actorId: authoritativeActorId,
          actorName: authoritativeActorName,
          actorRole: authoritativeActorRole,
          action: `Escalated to Level ${body.level}`,
          note: body.reason,
        };

        const row = await tx.complaint.update({
          where: { id },
          data: {
            escalationLevel: body.level,
            actionHistory: [...history, entry] as unknown as Prisma.InputJsonValue,
          },
        });

        await tx.auditLog.create({
          data: {
            id: `log-${Date.now()}`,
            timestamp: now,
            actorId: authoritativeActorId,
            actorName: authoritativeActorName,
            actorRole: authoritativeActorRole,
            action: 'ESCALATION_TRIGGERED',
            entityId: id,
            details: `Escalated ${id} to Level ${body.level}: ${body.reason}`,
            severity: 'warning',
          },
        });

        return row;
      }

      if (body.action === 'reopen') {
        const entry: ActionHistoryEntry = {
          id: `act-${Date.now()}`,
          timestamp: now.toISOString(),
          actorId: authoritativeActorId,
          actorName: authoritativeActorName,
          actorRole: authoritativeActorRole,
          action: 'Citizen Disputed & Reopened',
          note: body.reason,
        };

        const row = await tx.complaint.update({
          where: { id },
          data: {
            status: 'reopened',
            reopenReason: body.reason,
            reopenCount: (existing.reopenCount || 0) + 1,
            escalationLevel: Math.max(existing.escalationLevel, 1),
            actionHistory: [...history, entry] as unknown as Prisma.InputJsonValue,
          },
        });

        await tx.auditLog.create({
          data: {
            id: `log-${Date.now()}`,
            timestamp: now,
            actorId: authoritativeActorId,
            actorName: authoritativeActorName,
            actorRole: authoritativeActorRole,
            action: 'COMPLAINT_REOPENED',
            entityId: id,
            details: `Citizen reopened ${id}: ${body.reason}`,
            severity: 'warning',
          },
        });

        return row;
      }

      // feedback
      const entry: ActionHistoryEntry = {
        id: `act-${Date.now()}`,
        timestamp: now.toISOString(),
        actorId: authoritativeActorId,
        actorName: authoritativeActorName,
        actorRole: authoritativeActorRole,
        action: 'Citizen Feedback & Closure',
        note: `Rated ${body.feedback.rating}/5: "${body.feedback.comment}"`,
      };

      return tx.complaint.update({
        where: { id },
        data: {
          status: 'closed',
          closedAt: now,
          citizenFeedback: body.feedback as unknown as Prisma.InputJsonValue,
          actionHistory: [...history, entry] as unknown as Prisma.InputJsonValue,
        },
      });
    });

    await invalidateCacheKeys(['cache:complaints:public:p1', 'cache:bootstrap:public']);

    return NextResponse.json({
      configured: true,
      complaint: mapDbComplaint(updated),
    });
  } catch (error) {
    console.error('PATCH /api/complaints/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update complaint' }, { status: 500 });
  }
}
