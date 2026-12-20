import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false, applications: [] });
  }

  try {
    const prisma = getPrisma();
    const rows = await prisma.serviceApplication.findMany({ orderBy: { savedAt: 'desc' } });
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
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      serviceId: string;
      serviceName: string;
      portalName: string;
      referenceNumber: string;
      notes?: string;
      userId?: string;
    };

    if (!body.serviceId || !body.referenceNumber) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const prisma = getPrisma();
    const created = await prisma.serviceApplication.create({
      data: {
        id: body.id || `app-${Date.now()}`,
        serviceId: body.serviceId,
        serviceName: body.serviceName,
        portalName: body.portalName,
        referenceNumber: body.referenceNumber,
        notes: body.notes || '',
        userId: body.userId || 'guest',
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
    return NextResponse.json({ error: 'Failed to save reference' }, { status: 500 });
  }
}
