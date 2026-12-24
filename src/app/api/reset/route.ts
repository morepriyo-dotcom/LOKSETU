import { NextRequest, NextResponse } from 'next/server';
import { isDatabaseConfigured } from '@/lib/prisma';
import { resetDatabaseToSeed } from '@/lib/dbSeed';
import { requireActorRole } from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import { invalidateCacheKeys } from '@/lib/redisCache';

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(`reset:${getClientIp(request)}`, { limit: 5, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireActorRole(['platform_admin']);
  if (authResult.error) return authResult.error;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    await resetDatabaseToSeed();
    await invalidateCacheKeys(['cache:complaints:public:p1', 'cache:bootstrap:public']);
    return NextResponse.json({ configured: true, success: true });
  } catch (error) {
    console.error('POST /api/reset error:', error);
    return NextResponse.json({ error: 'Failed to reset database' }, { status: 500 });
  }
}
