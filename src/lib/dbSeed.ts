import type { Prisma } from '@prisma/client';
import {
  initialUsers,
  initialComplaints,
  initialNotifications,
  initialAuditLogs,
  initialPlatformSettings,
} from '@/data/mockData';
import type {
  UserProfile,
  UserRole,
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  AIAssessment,
  ActionHistoryEntry,
  CitizenFeedback,
  NotificationItem,
  AuditLog,
  PlatformSettings,
} from '@/types';
import { getPrisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/cryptoAuth';

type DbUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  canSupervise: boolean;
  district: string;
  mandal: string | null;
  departmentId: string | null;
  departmentName: string | null;
  designation: string | null;
  avatar: string | null;
  badge: string | null;
  createdAt: Date;
};

type DbComplaint = {
  id: string;
  citizenId: string;
  citizenName: string;
  citizenPhone: string;
  citizenEmail: string | null;
  title: string;
  description: string;
  category: string;
  departmentId: string;
  departmentName: string;
  district: string;
  mandal: string;
  locality: string;
  address: string;
  pincode: string;
  coordinates: Prisma.JsonValue | null;
  attachments: Prisma.JsonValue;
  priority: string;
  status: string;
  assignedOfficerId: string | null;
  assignedOfficerName: string | null;
  assignedOfficerDesignation: string | null;
  supervisorId: string | null;
  supervisorName: string | null;
  slaHours: number;
  slaDeadline: Date;
  submittedAt: Date;
  acknowledgedAt: Date | null;
  resolvedAt: Date | null;
  closedAt: Date | null;
  isOverdue: boolean;
  escalationLevel: number;
  aiAssessment: Prisma.JsonValue;
  actionHistory: Prisma.JsonValue;
  citizenFeedback: Prisma.JsonValue | null;
  reopenReason: string | null;
  reopenCount: number;
  resolutionEvidence: Prisma.JsonValue | null;
};

export function mapDbUser(u: DbUser): UserProfile {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role as UserRole,
    canSupervise: u.canSupervise,
    district: u.district,
    mandal: u.mandal ?? undefined,
    departmentId: u.departmentId ?? undefined,
    departmentName: u.departmentName ?? undefined,
    designation: u.designation ?? undefined,
    avatar: u.avatar ?? undefined,
    badge: u.badge ?? undefined,
    createdAt: u.createdAt.toISOString(),
  };
}

export function mapDbComplaint(c: DbComplaint): Complaint {
  return {
    id: c.id,
    citizenId: c.citizenId,
    citizenName: c.citizenName,
    citizenPhone: c.citizenPhone,
    citizenEmail: c.citizenEmail ?? undefined,
    title: c.title,
    description: c.description,
    category: c.category as ComplaintCategory,
    departmentId: c.departmentId,
    departmentName: c.departmentName,
    district: c.district,
    mandal: c.mandal,
    locality: c.locality,
    address: c.address,
    pincode: c.pincode,
    coordinates: (c.coordinates as Complaint['coordinates']) ?? undefined,
    attachments: (c.attachments as Complaint['attachments']) ?? [],
    priority: c.priority as ComplaintPriority,
    status: c.status as ComplaintStatus,
    assignedOfficerId: c.assignedOfficerId ?? undefined,
    assignedOfficerName: c.assignedOfficerName ?? undefined,
    assignedOfficerDesignation: c.assignedOfficerDesignation ?? undefined,
    supervisorId: c.supervisorId ?? undefined,
    supervisorName: c.supervisorName ?? undefined,
    slaHours: c.slaHours,
    slaDeadline: c.slaDeadline.toISOString(),
    submittedAt: c.submittedAt.toISOString(),
    acknowledgedAt: c.acknowledgedAt?.toISOString(),
    resolvedAt: c.resolvedAt?.toISOString(),
    closedAt: c.closedAt?.toISOString(),
    isOverdue: c.isOverdue,
    escalationLevel: c.escalationLevel as 0 | 1 | 2,
    aiAssessment: c.aiAssessment as unknown as AIAssessment,
    actionHistory: (c.actionHistory as unknown as ActionHistoryEntry[]) ?? [],
    citizenFeedback: (c.citizenFeedback as unknown as CitizenFeedback) ?? undefined,
    reopenReason: c.reopenReason ?? undefined,
    reopenCount: c.reopenCount,
    resolutionEvidence: (c.resolutionEvidence as unknown as Complaint['resolutionEvidence']) ?? undefined,
  };
}

async function seedAllTables() {
  const prisma = getPrisma();
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD;
  const defaultPasswordHash = defaultPassword ? hashPassword(defaultPassword) : null;

  await prisma.$transaction(async (tx) => {
    await tx.user.createMany({
      data: initialUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        passwordHash: defaultPasswordHash,
        canSupervise: Boolean(u.canSupervise),
        district: u.district,
        mandal: u.mandal ?? null,
        departmentId: u.departmentId ?? null,
        departmentName: u.departmentName ?? null,
        designation: u.designation ?? null,
        avatar: u.avatar ?? null,
        badge: u.badge ?? null,
        createdAt: new Date(u.createdAt),
      })),
      skipDuplicates: true,
    });

    await tx.complaint.createMany({
      data: initialComplaints.map((c) => ({
        id: c.id,
        citizenId: c.citizenId,
        citizenName: c.citizenName,
        citizenPhone: c.citizenPhone,
        citizenEmail: c.citizenEmail ?? null,
        title: c.title,
        description: c.description,
        category: c.category,
        departmentId: c.departmentId,
        departmentName: c.departmentName,
        district: c.district,
        mandal: c.mandal,
        locality: c.locality,
        address: c.address,
        pincode: c.pincode,
        coordinates: (c.coordinates as Prisma.InputJsonValue) ?? undefined,
        attachments: c.attachments as unknown as Prisma.InputJsonValue,
        priority: c.priority,
        status: c.status,
        assignedOfficerId: c.assignedOfficerId ?? null,
        assignedOfficerName: c.assignedOfficerName ?? null,
        assignedOfficerDesignation: c.assignedOfficerDesignation ?? null,
        supervisorId: c.supervisorId ?? null,
        supervisorName: c.supervisorName ?? null,
        slaHours: c.slaHours,
        slaDeadline: new Date(c.slaDeadline),
        submittedAt: new Date(c.submittedAt),
        acknowledgedAt: c.acknowledgedAt ? new Date(c.acknowledgedAt) : null,
        resolvedAt: c.resolvedAt ? new Date(c.resolvedAt) : null,
        closedAt: c.closedAt ? new Date(c.closedAt) : null,
        isOverdue: c.isOverdue,
        escalationLevel: c.escalationLevel,
        aiAssessment: c.aiAssessment as unknown as Prisma.InputJsonValue,
        actionHistory: c.actionHistory as unknown as Prisma.InputJsonValue,
        citizenFeedback: (c.citizenFeedback as unknown as Prisma.InputJsonValue) ?? undefined,
        reopenReason: c.reopenReason ?? null,
        reopenCount: c.reopenCount ?? 0,
        resolutionEvidence: (c.resolutionEvidence as unknown as Prisma.InputJsonValue) ?? undefined,
      })),
      skipDuplicates: true,
    });

    await tx.notification.createMany({
      data: initialNotifications.map((n) => ({
        id: n.id,
        recipientId: n.recipientId,
        recipientRole: n.recipientRole ?? 'citizen',
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.read,
        createdAt: new Date(n.createdAt),
        link: n.link ?? null,
      })),
      skipDuplicates: true,
    });

    await tx.auditLog.createMany({
      data: initialAuditLogs.map((l) => ({
        id: l.id,
        timestamp: new Date(l.timestamp),
        actorId: l.actorId,
        actorName: l.actorName,
        actorRole: l.actorRole,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        details: l.details,
        ipAddress: l.ipAddress,
        severity: l.severity,
      })),
      skipDuplicates: true,
    });

    await tx.platformSetting.upsert({
      where: { id: 'default' },
      update: {},
      create: {
        id: 'default',
        aiScreeningThreshold: initialPlatformSettings.aiScreeningThreshold,
        autoEscalationHours: initialPlatformSettings.autoEscalationHours,
        enableGeminiRealtime: initialPlatformSettings.enableGeminiRealtime,
        enableSmsNotifications: initialPlatformSettings.enableSmsNotifications,
        enableEmailNotifications: initialPlatformSettings.enableEmailNotifications,
        maintenanceMode: initialPlatformSettings.maintenanceMode,
        enforceMfaForOfficials: initialPlatformSettings.enforceMfaForOfficials,
        activeLanguage: initialPlatformSettings.activeLanguage,
      },
    });
  });
}

export async function ensureDatabaseSeeded(): Promise<void> {
  const prisma = getPrisma();
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    await seedAllTables();
  }
}

export async function resetDatabaseToSeed(): Promise<void> {
  const prisma = getPrisma();
  await prisma.$transaction([
    prisma.complaint.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.platformSetting.deleteMany(),
    prisma.user.deleteMany(),
  ]);
  await seedAllTables();
}

export type { NotificationItem, AuditLog, PlatformSettings };
