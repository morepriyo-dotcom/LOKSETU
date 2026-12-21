import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, type RateLimitResult } from '@/lib/rateLimitCore';

export { checkRateLimit, type RateLimitResult };

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function rateLimitResponse(resetInSeconds: number): NextResponse {
  return NextResponse.json(
    { error: 'Too many requests. Please wait and try again.' },
    {
      status: 429,
      headers: {
        'Retry-After': String(resetInSeconds),
      },
    }
  );
}
