import { cookies } from 'next/headers';
import { decodeSessionToken, encodeSessionToken } from '@/lib/sessionToken';
import type { AuthSession, UserRole } from '@/types';

const SESSION_COOKIE_NAME = 'loksetu_session';

export { decodeSessionToken, encodeSessionToken };

export async function getServerSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  return decodeSessionToken(raw);
}

export function getSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function hasRole(session: AuthSession | null, allowed: UserRole[]): boolean {
  if (!session) return false;
  return allowed.includes(session.role);
}
