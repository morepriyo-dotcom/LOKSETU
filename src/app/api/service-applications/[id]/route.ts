import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAuthenticatedActor } from '@/lib/serverAuth';
import { sanitizeSingleLine } from '@/lib/sanitize';

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const { id } = await context.params;
    const cleanId = sanitizeSingleLine(id, 128);
    if (!cleanId) {
      return NextResponse.json({ error: 'Invalid application ID' }, { status: 400 });
    }

    const prisma = getPrisma();
    const { actor } = authResult;
    const existing = await prisma.serviceApplication.findUnique({
      where: { id: cleanId },
      select: { userId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    if (existing.userId !== actor.userId && actor.role !== 'platform_admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.serviceApplication.delete({ where: { id: cleanId } });
    return NextResponse.json({ configured: true, success: true });
  } catch (error) {
    console.error('DELETE /api/service-applications/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete reference' }, { status: 500 });
  }
}
