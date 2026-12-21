import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbComplaint } from '@/lib/dbSeed';
import { screenComplaintLocally } from '@/lib/gemini';
import { initialDepartments, initialUsers } from '@/data/mockData';
import {
  getAuthenticatedActor,
  redactComplaintForActor,
  requireAuthenticatedActor,
} from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import {
  sanitizeEmail,
  sanitizeMultiline,
  sanitizePhone,
  sanitizePincode,
  sanitizeSingleLine,
} from '@/lib/sanitize';
import type { Complaint } from '@/types';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false, complaints: [] });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const [rows, actor] = await Promise.all([
      prisma.complaint.findMany({ orderBy: { submittedAt: 'desc' } }),
      getAuthenticatedActor(),
    ]);
    const complaints = rows.map((row) => redactComplaintForActor(mapDbComplaint(row), actor));
    return NextResponse.json({
      configured: true,
      complaints,
    });
  } catch (error) {
    console.error('GET /api/complaints error:', error);
    return NextResponse.json({ error: 'Failed to fetch complaints' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(`complaints-post:${getClientIp(request)}`, { limit: 15, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const body = (await request.json()) as Partial<Complaint>;

    const cleanTitle = sanitizeSingleLine(body.title, 200);
    const cleanDescription = sanitizeMultiline(body.description, 4000);
    const cleanCitizenName = sanitizeSingleLine(body.citizenName, 120);

    if (!cleanTitle || !cleanDescription || !cleanCitizenName) {
      return NextResponse.json({ error: 'Missing required complaint fields' }, { status: 400 });
    }

    const existing = await prisma.complaint.findMany({ orderBy: { submittedAt: 'desc' } });
    const mappedExisting = existing.map(mapDbComplaint);
    const aiAssessment = screenComplaintLocally(cleanTitle, cleanDescription, mappedExisting);

    const now = new Date();
    const slaHours = body.slaHours || (aiAssessment.suggestedPriority === 'critical' ? 24 : 48);
    const slaDeadline = new Date(now.getTime() + slaHours * 60 * 60 * 1000);

    const deptId = sanitizeSingleLine(body.departmentId, 64) || aiAssessment.suggestedDepartmentId;
    const deptObj = initialDepartments.find((d) => d.id === deptId);
    const assignedOfficer = initialUsers.find((u) => u.role === 'officer' && u.departmentId === deptId);
    const actorUserId = authResult.actor.userId;
    const cleanLocality = sanitizeSingleLine(body.locality, 120) || 'Local Ward';
    const cleanDistrict = sanitizeSingleLine(body.district, 80) || 'Hyderabad';
    const cleanMandal = sanitizeSingleLine(body.mandal, 80) || 'Serilingampally';
    const cleanAddress = sanitizeSingleLine(body.address, 250);
    const cleanPincode = sanitizePincode(body.pincode) || '500049';
    const cleanPhone = sanitizePhone(body.citizenPhone) || '';
    const cleanEmail = sanitizeEmail(body.citizenEmail);

    const actionHistory = [
      {
        id: `act-${Date.now()}-1`,
        timestamp: now.toISOString(),
        actorId: actorUserId,
        actorName: cleanCitizenName,
        actorRole: authResult.actor.role,
        action: 'Complaint Submitted',
        note: 'Registered via LOKSETU Citizen Portal',
      },
      {
        id: `act-${Date.now()}-2`,
        timestamp: now.toISOString(),
        actorId: 'sys-ai',
        actorName: 'LOKSETU AI Engine',
        actorRole: 'platform_admin',
        action: 'AI Auto-Screened & Routed',
        note: `Classified as ${aiAssessment.suggestedCategory} (${aiAssessment.confidenceScore}% confidence). Routed to ${deptObj?.name || body.departmentName || aiAssessment.suggestedDepartment}.`,
      },
    ];

    let created = null;
    let finalId = '';

    for (let attempt = 0; attempt < 5; attempt++) {
      const candidateId = `LKS-2026-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      try {
        created = await prisma.$transaction(async (tx) => {
          const complaint = await tx.complaint.create({
            data: {
              id: candidateId,
              citizenId: actorUserId,
              citizenName: cleanCitizenName,
              citizenPhone: cleanPhone,
              citizenEmail: cleanEmail,
              title: cleanTitle,
              description: cleanDescription,
              category: body.category || aiAssessment.suggestedCategory,
              departmentId: deptId,
              departmentName: deptObj?.name || sanitizeSingleLine(body.departmentName, 160) || aiAssessment.suggestedDepartment,
              district: cleanDistrict,
              mandal: cleanMandal,
              locality: cleanLocality,
              address: cleanAddress,
              pincode: cleanPincode,
              coordinates: (body.coordinates as Prisma.InputJsonValue) ?? undefined,
              attachments: (body.attachments || []) as unknown as Prisma.InputJsonValue,
              priority: body.priority || aiAssessment.suggestedPriority,
              status: 'assigned',
              assignedOfficerId: assignedOfficer?.id ?? null,
              assignedOfficerName: assignedOfficer?.name ?? 'Pending Officer Allocation',
              assignedOfficerDesignation: assignedOfficer?.designation ?? null,
              slaHours,
              slaDeadline,
              submittedAt: now,
              isOverdue: false,
              escalationLevel: 0,
              aiAssessment: aiAssessment as unknown as Prisma.InputJsonValue,
              actionHistory: actionHistory as unknown as Prisma.InputJsonValue,
              reopenCount: 0,
            },
          });

          await tx.auditLog.create({
            data: {
              id: `log-${Date.now()}`,
              timestamp: now,
              actorId: actorUserId,
              actorName: cleanCitizenName,
              actorRole: authResult.actor.role,
              action: 'COMPLAINT_CREATED',
              entityId: candidateId,
              details: `Submitted ${candidateId} to ${deptObj?.code || deptId} with AI confidence ${aiAssessment.confidenceScore}%`,
              severity: 'info',
            },
          });

          if (assignedOfficer) {
            await tx.notification.create({
              data: {
                id: `notif-${Date.now()}`,
                recipientId: assignedOfficer.id,
                recipientRole: 'officer',
                title: `New Case Assigned: ${candidateId}`,
                message: `${cleanTitle} in ${cleanLocality}. SLA: ${slaHours}h.`,
                type: aiAssessment.suggestedPriority === 'critical' ? 'alert' : 'info',
                read: false,
                createdAt: now,
                link: `/complaints/${candidateId}`,
              },
            });
          }

          return complaint;
        });
        finalId = candidateId;
        break;
      } catch (err: unknown) {
        const prismaCode = (err as { code?: string })?.code;
        if (prismaCode === 'P2002' && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    if (!created || !finalId) {
      return NextResponse.json({ error: 'Failed to allocate unique complaint ID' }, { status: 500 });
    }

    return NextResponse.json({
      configured: true,
      complaint: mapDbComplaint(created),
    });
  } catch (error) {
    console.error('POST /api/complaints error:', error);
    return NextResponse.json({ error: 'Failed to create complaint' }, { status: 500 });
  }
}
