import { NextResponse } from 'next/server';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: false, configured: false, message: 'DATABASE_URL is not configured' },
      { status: 200 }
    );
  }

  try {
    const prisma = getPrisma();
    const [users, complaints, notifications, auditLogs] = await Promise.all([
      prisma.user.count(),
      prisma.complaint.count(),
      prisma.notification.count(),
      prisma.auditLog.count(),
    ]);
    return NextResponse.json({
      ok: true,
      configured: true,
      counts: { users, complaints, notifications, auditLogs },
    });
  } catch (error) {
    console.error('Database health check failed:', error);
    return NextResponse.json(
      { ok: false, configured: true, error: 'Database connection failed' },
      { status: 503 }
    );
  }
}
