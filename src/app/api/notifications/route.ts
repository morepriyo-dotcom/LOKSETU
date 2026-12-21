import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAuthenticatedActor } from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import { sanitizeSingleLine } from '@/lib/sanitize';

export async function PATCH(request: NextRequest) {
  const limit = await checkRateLimit(`notifications:${getClientIp(request)}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as { id?: string; markAll?: boolean };
    const prisma = getPrisma();
    const { actor } = authResult;

    const ownerFilter = {
      OR: [
        { recipientId: actor.userId },
        { recipientRole: actor.role },
        { recipientId: 'all' },
      ],
    };

    if (body.markAll) {
      await prisma.notification.updateMany({
        where: ownerFilter,
        data: { read: true },
      });
    } else if (body.id) {
      const cleanId = sanitizeSingleLine(body.id, 128);
      if (!cleanId) {
        return NextResponse.json({ error: 'Invalid notification ID' }, { status: 400 });
      }
      await prisma.notification.updateMany({
        where: {
          AND: [{ id: cleanId }, ownerFilter],
        },
        data: { read: true },
      });
    }

    return NextResponse.json({ configured: true, success: true });
  } catch (error) {
    console.error('PATCH /api/notifications error:', error);
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
  }
}
