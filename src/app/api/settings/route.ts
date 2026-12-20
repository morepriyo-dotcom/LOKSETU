import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import type { PlatformSettings, UserRole } from '@/types';

export async function PATCH(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as {
      settings: Partial<PlatformSettings>;
      actorId?: string;
      actorName?: string;
      actorRole?: UserRole;
    };

    const prisma = getPrisma();
    const updated = await prisma.platformSetting.upsert({
      where: { id: 'default' },
      update: body.settings,
      create: {
        id: 'default',
        aiScreeningThreshold: body.settings.aiScreeningThreshold ?? 75,
        autoEscalationHours: body.settings.autoEscalationHours ?? 48,
        enableGeminiRealtime: body.settings.enableGeminiRealtime ?? true,
        enableSmsNotifications: body.settings.enableSmsNotifications ?? true,
        enableEmailNotifications: body.settings.enableEmailNotifications ?? true,
        maintenanceMode: body.settings.maintenanceMode ?? false,
        enforceMfaForOfficials: body.settings.enforceMfaForOfficials ?? true,
        activeLanguage: body.settings.activeLanguage ?? 'en',
      },
    });

    await prisma.auditLog.create({
      data: {
        id: `log-${Date.now()}`,
        timestamp: new Date(),
        actorId: body.actorId || 'usr-platform',
        actorName: body.actorName || 'Platform Admin',
        actorRole: body.actorRole || 'platform_admin',
        action: 'PLATFORM_SETTINGS_UPDATED',
        entityType: 'ai_config',
        entityId: 'sys-config',
        details: `Updated platform settings: ${JSON.stringify(body.settings)}`,
        ipAddress: '127.0.0.1',
        severity: 'security',
      },
    });

    return NextResponse.json({ configured: true, platformSettings: updated });
  } catch (error) {
    console.error('PATCH /api/settings error:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
