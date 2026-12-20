import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbComplaint } from '@/lib/dbSeed';
import { screenComplaintLocally } from '@/lib/gemini';
import { initialDepartments, initialUsers } from '@/data/mockData';
import type { Complaint } from '@/types';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false, complaints: [] });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const rows = await prisma.complaint.findMany({ orderBy: { submittedAt: 'desc' } });
    return NextResponse.json({
      configured: true,
      complaints: rows.map(mapDbComplaint),
    });
  } catch (error) {
    console.error('GET /api/complaints error:', error);
    return NextResponse.json({ error: 'Failed to fetch complaints' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const body = (await request.json()) as Partial<Complaint>;

    if (!body.title || !body.description || !body.citizenId || !body.citizenName) {
      return NextResponse.json({ error: 'Missing required complaint fields' }, { status: 400 });
    }

    const existing = await prisma.complaint.findMany({ orderBy: { submittedAt: 'desc' } });
    const mappedExisting = existing.map(mapDbComplaint);
    const aiAssessment = screenComplaintLocally(body.title, body.description, mappedExisting);

    const now = new Date();
    const slaHours = body.slaHours || (aiAssessment.suggestedPriority === 'critical' ? 24 : 48);
    const slaDeadline = new Date(now.getTime() + slaHours * 60 * 60 * 1000);

    const deptId = body.departmentId || aiAssessment.suggestedDepartmentId;
    const deptObj = initialDepartments.find((d) => d.id === deptId);
    const assignedOfficer = initialUsers.find((u) => u.role === 'officer' && u.departmentId === deptId);
    const newId = body.id || `LKS-2026-${Math.floor(7856 + Math.random() * 2000)}`;

    const actionHistory = [
      {
        id: `act-${Date.now()}-1`,
        timestamp: now.toISOString(),
        actorId: body.citizenId,
        actorName: body.citizenName,
        actorRole: 'citizen',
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

    const created = await prisma.$transaction(async (tx) => {
      const complaint = await tx.complaint.create({
        data: {
          id: newId,
          citizenId: body.citizenId!,
          citizenName: body.citizenName!,
          citizenPhone: body.citizenPhone || '',
          citizenEmail: body.citizenEmail ?? null,
          title: body.title!,
          description: body.description!,
          category: body.category || aiAssessment.suggestedCategory,
          departmentId: deptId,
          departmentName: deptObj?.name || body.departmentName || aiAssessment.suggestedDepartment,
          district: body.district || 'Hyderabad',
          mandal: body.mandal || 'Serilingampally',
          locality: body.locality || 'Local Ward',
          address: body.address || '',
          pincode: body.pincode || '500049',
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
          actorId: body.citizenId!,
          actorName: body.citizenName!,
          actorRole: 'citizen',
          action: 'COMPLAINT_CREATED',
          entityId: newId,
          details: `Submitted ${newId} to ${deptObj?.code || deptId} with AI confidence ${aiAssessment.confidenceScore}%`,
          severity: 'info',
        },
      });

      if (assignedOfficer) {
        await tx.notification.create({
          data: {
            id: `notif-${Date.now()}`,
            recipientId: assignedOfficer.id,
            recipientRole: 'officer',
            title: `New Case Assigned: ${newId}`,
            message: `${body.title} in ${body.locality || 'your jurisdiction'}. SLA: ${slaHours}h.`,
            type: aiAssessment.suggestedPriority === 'critical' ? 'alert' : 'info',
            read: false,
            createdAt: now,
            link: `/complaints/${newId}`,
          },
        });
      }

      return complaint;
    });

    return NextResponse.json({
      configured: true,
      complaint: mapDbComplaint(created),
    });
  } catch (error) {
    console.error('POST /api/complaints error:', error);
    return NextResponse.json({ error: 'Failed to create complaint' }, { status: 500 });
  }
}
