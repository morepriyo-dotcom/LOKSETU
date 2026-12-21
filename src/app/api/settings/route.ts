import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireActorRole } from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import type { PlatformSettings } from '@/types';

export async function PATCH(request: NextRequest) {
  const limit = await checkRateLimit(`settings:${getClientIp(request)}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireActorRole(['platform_admin']);
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as {
      settings?: Partial<PlatformSettings>;
    };

    const incoming = body?.settings || {};
    const sanitizedSettings: Partial<PlatformSettings> = {};

    if (typeof incoming.aiScreeningThreshold === 'number' && Number.isFinite(incoming.aiScreeningThreshold)) {
      sanitizedSettings.aiScreeningThreshold = Math.min(95, Math.max(50, Math.round(incoming.aiScreeningThreshold)));
    }
    if (typeof incoming.autoEscalationHours === 'number' && Number.isFinite(incoming.autoEscalationHours)) {
      sanitizedSettings.autoEscalationHours = Math.min(168, Math.max(12, Math.round(incoming.autoEscalationHours)));
    }
    if (typeof incoming.enableGeminiRealtime === 'boolean') {
      sanitizedSettings.enableGeminiRealtime = incoming.enableGeminiRealtime;
    }
    if (typeof incoming.enableSmsNotifications === 'boolean') {
      sanitizedSettings.enableSmsNotifications = incoming.enableSmsNotifications;
    }
    if (typeof incoming.enableEmailNotifications === 'boolean') {
      sanitizedSettings.enableEmailNotifications = incoming.enableEmailNotifications;
    }
    if (typeof incoming.maintenanceMode === 'boolean') {
      sanitizedSettings.maintenanceMode = incoming.maintenanceMode;
    }
    if (typeof incoming.enforceMfaForOfficials === 'boolean') {
      sanitizedSettings.enforceMfaForOfficials = incoming.enforceMfaForOfficials;
    }
    if (incoming.activeLanguage === 'en' || incoming.activeLanguage === 'te') {
      sanitizedSettings.activeLanguage = incoming.activeLanguage;
    }

    const prisma = getPrisma();
    const updated = await prisma.platformSetting.upsert({
      where: { id: 'default' },
      update: sanitizedSettings,
      create: {
        id: 'default',
        aiScreeningThreshold: sanitizedSettings.aiScreeningThreshold ?? 75,
        autoEscalationHours: sanitizedSettings.autoEscalationHours ?? 48,
        enableGeminiRealtime: sanitizedSettings.enableGeminiRealtime ?? true,
        enableSmsNotifications: sanitizedSettings.enableSmsNotifications ?? true,
        enableEmailNotifications: sanitizedSettings.enableEmailNotifications ?? true,
        maintenanceMode: sanitizedSettings.maintenanceMode ?? false,
        enforceMfaForOfficials: sanitizedSettings.enforceMfaForOfficials ?? true,
        activeLanguage: sanitizedSettings.activeLanguage ?? 'en',
      },
    });

    await prisma.auditLog.create({
      data: {
        id: `log-${Date.now()}`,
        timestamp: new Date(),
        actorId: authResult.actor.userId,
        actorName: 'Platform Admin',
        actorRole: authResult.actor.role,
        action: 'PLATFORM_SETTINGS_UPDATED',
        entityType: 'ai_config',
        entityId: 'sys-config',
        details: `Updated platform settings: ${JSON.stringify(sanitizedSettings)}`,
        ipAddress: getClientIp(request),
        severity: 'warning',
      },
    });

    return NextResponse.json({ configured: true, settings: updated });
  } catch (error) {
    console.error('PATCH /api/settings error:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
