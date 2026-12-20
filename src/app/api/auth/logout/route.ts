import { NextResponse } from 'next/server';
import { getSessionCookieOptions } from '@/lib/session';

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(getSessionCookieOptions().name, '', {
    ...getSessionCookieOptions(),
    maxAge: 0,
  });
  return response;
}
