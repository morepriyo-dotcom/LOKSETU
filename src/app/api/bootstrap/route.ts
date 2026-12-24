import { NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { ensureDatabaseSeeded, mapDbComplaint, mapDbUser } from '@/lib/dbSeed';
import { getServerSession } from '@/lib/session';
import {
  getAuthenticatedActor,
  isOfficialRole,
  redactComplaintForActor,
} from '@/lib/serverAuth';
import { getCachedJson, setCachedJson } from '@/lib/redisCache';

const PUBLIC_BOOTSTRAP_CACHE_KEY = 'cache:bootstrap:public';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const [actor, session] = await Promise.all([getAuthenticatedActor(), getServerSession()]);
    if (!actor) {
      const cached = await getCachedJson<Record<string, unknown>>(PUBLIC_BOOTSTRAP_CACHE_KEY);
      if (cached) {
        return NextResponse.json(cached);
      }
    }

    await ensureDatabaseSeeded();
    const prisma = getPrisma();
    const isOfficial = Boolean(actor && isOfficialRole(actor.role));

    const [users, complaints, notifications, auditLogs, settings] = await Promise.all([
      actor ? prisma.user.findMany({ orderBy: { createdAt: 'asc' } }) : Promise.resolve([]),
      prisma.complaint.findMany({ orderBy: { submittedAt: 'desc' }, take: 50 }),
      actor ? prisma.notification.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }) : Promise.resolve([]),
      isOfficial
        ? prisma.auditLog.findMany({ orderBy: { timestamp: 'desc' }, take: 100 })
        : Promise.resolve([]),
      prisma.platformSetting.findUnique({ where: { id: 'default' } }),
    ]);

    const payload = {
      configured: true,
      users: users.map(mapDbUser),
      complaints: complaints.map((row) => redactComplaintForActor(mapDbComplaint(row), actor)),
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
    };

    if (!actor) {
      await setCachedJson(PUBLIC_BOOTSTRAP_CACHE_KEY, payload, 30);
    }

    return NextResponse.json(payload);
  } catch (error) {
    console.error('Bootstrap API error:', error);
    return NextResponse.json(
      { configured: true, error: 'Failed to load data from PostgreSQL' },
      { status: 500 }
    );
  }
}
