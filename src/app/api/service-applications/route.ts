import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAuthenticatedActor } from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import { sanitizeMultiline, sanitizeSingleLine } from '@/lib/sanitize';

export async function GET() {
  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false, applications: [] });
  }

  try {
    const prisma = getPrisma();
    const { actor } = authResult;
    const rows = await prisma.serviceApplication.findMany({
      where: actor.role === 'platform_admin' ? undefined : { userId: actor.userId },
      orderBy: { savedAt: 'desc' },
    });
    return NextResponse.json({
      configured: true,
      applications: rows.map((r) => ({
        ...r,
        savedAt: r.savedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('GET /api/service-applications error:', error);
    return NextResponse.json({ error: 'Failed to load service applications' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(`service-apps:${getClientIp(request)}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      serviceId?: string;
      serviceName?: string;
      portalName?: string;
      referenceNumber?: string;
      notes?: string;
    };

    const serviceId = sanitizeSingleLine(body.serviceId, 128);
    const serviceName = sanitizeSingleLine(body.serviceName, 200);
    const portalName = sanitizeSingleLine(body.portalName, 200);
    const referenceNumber = sanitizeSingleLine(body.referenceNumber, 120);
    const notes = sanitizeMultiline(body.notes, 1000);

    if (!serviceId || !referenceNumber) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const prisma = getPrisma();
    const created = await prisma.serviceApplication.create({
      data: {
        id: `app-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        serviceId,
        serviceName: serviceName || serviceId,
        portalName: portalName || 'Official Telangana Portal',
        referenceNumber,
        notes,
        userId: authResult.actor.userId,
        savedAt: new Date(),
      },
    });

    return NextResponse.json({
      configured: true,
      application: {
        ...created,
        savedAt: created.savedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('POST /api/service-applications error:', error);
    return NextResponse.json({ error: 'Failed to save service reference' }, { status: 500 });
  }
}
