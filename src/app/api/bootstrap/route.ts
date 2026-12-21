import { NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbComplaint, mapDbUser } from '@/lib/dbSeed';
import { getServerSession } from '@/lib/session';
import { getAuthenticatedActor } from '@/lib/serverAuth';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const [actor, session] = await Promise.all([getAuthenticatedActor(), getServerSession()]);
    const isOfficial =
      actor && ['officer', 'collector', 'state_admin', 'platform_admin'].includes(actor.role);

    const [users, complaints, notifications, auditLogs, settings] = await Promise.all([
      actor ? prisma.user.findMany({ orderBy: { createdAt: 'asc' } }) : Promise.resolve([]),
      prisma.complaint.findMany({ orderBy: { submittedAt: 'desc' } }),
      actor ? prisma.notification.findMany({ orderBy: { createdAt: 'desc' } }) : Promise.resolve([]),
      isOfficial
        ? prisma.auditLog.findMany({ orderBy: { timestamp: 'desc' }, take: 100 })
        : Promise.resolve([]),
      prisma.platformSetting.findUnique({ where: { id: 'default' } }),
    ]);

    return NextResponse.json({
      configured: true,
      users: users.map(mapDbUser),
      complaints: complaints.map((row) => {
        const mapped = mapDbComplaint(row);
        if (!actor) {
          return {
            ...mapped,
            citizenPhone: '',
            citizenEmail: undefined,
          };
        }
        return mapped;
      }),
      notifications: notifications.map((n) => ({
        ...n,
        createdAt: n.createdAt.toISOString(),
        link: n.link ?? undefined,
      })),
      auditLogs: auditLogs.map((l) => ({
        ...l,
        timestamp: l.timestamp.toISOString(),
      })),
      platformSettings: settings
        ? {
            aiScreeningThreshold: settings.aiScreeningThreshold,
            autoEscalationHours: settings.autoEscalationHours,
            enableGeminiRealtime: settings.enableGeminiRealtime,
            enableSmsNotifications: settings.enableSmsNotifications,
            enableEmailNotifications: settings.enableEmailNotifications,
            maintenanceMode: settings.maintenanceMode,
            enforceMfaForOfficials: settings.enforceMfaForOfficials,
            activeLanguage: settings.activeLanguage as 'en' | 'te',
          }
        : undefined,
      session,
    });
  } catch (error) {
    console.error('Bootstrap API error:', error);
    return NextResponse.json(
      { configured: true, error: 'Failed to load data from PostgreSQL' },
      { status: 500 }
    );
  }
}
