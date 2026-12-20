import { NextResponse } from 'next/server';
import { isDatabaseConfigured } from '@/lib/prisma';
import { resetDatabaseToSeed } from '@/lib/dbSeed';

export async function POST() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    await resetDatabaseToSeed();
    return NextResponse.json({ configured: true, success: true });
  } catch (error) {
    console.error('POST /api/reset error:', error);
    return NextResponse.json({ error: 'Failed to reset database' }, { status: 500 });
  }
}
