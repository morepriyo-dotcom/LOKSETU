import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const { id } = await context.params;
    const prisma = getPrisma();
    await prisma.serviceApplication.delete({ where: { id } });
    return NextResponse.json({ configured: true, success: true });
  } catch (error) {
    console.error('DELETE /api/service-applications/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete reference' }, { status: 500 });
  }
}
