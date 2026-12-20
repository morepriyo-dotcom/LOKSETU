import { NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbComplaint, mapDbUser } from '@/lib/dbSeed';
import { getServerSession } from '@/lib/session';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const [users, complaints, notifications, auditLogs, settings, session] = await Promise.all([
      prisma.user.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.complaint.findMany({ orderBy: { submittedAt: 'desc' } }),
      prisma.notification.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.auditLog.findMany({ orderBy: { timestamp: 'desc' }, take: 100 }),
      prisma.platformSetting.findUnique({ where: { id: 'default' } }),
      getServerSession(),
    ]);

    return NextResponse.json({
      configured: true,
      users: users.map(mapDbUser),
      complaints: complaints.map(mapDbComplaint),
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
