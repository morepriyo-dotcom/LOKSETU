import crypto from 'node:crypto';
import type { AuthSession } from '@/types';

function getAuthSecret(): string {
  if (process.env.AUTH_SECRET) {
    return process.env.AUTH_SECRET;
  }
  if (process.env.CLERK_SECRET_KEY) {
    return crypto
      .createHash('sha256')
      .update(`loksetu-session:${process.env.CLERK_SECRET_KEY}`)
      .digest('hex');
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET environment variable must be set in production.');
  }
  return 'loksetu-dev-only-secret-do-not-use-in-prod';
}

function signPayload(payloadBase64: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(payloadBase64)
    .digest('base64url');
}

export function encodeSessionToken(session: AuthSession): string {
  const payloadBase64 = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
  const signature = signPayload(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

export function decodeSessionToken(token: string): AuthSession | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadBase64, signature] = parts;
  const expectedSig = signPayload(payloadBase64);

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf8')) as AuthSession;
    if (!parsed.userId || !parsed.role) return null;
    if (parsed.loggedInAt) {
      const issuedAt = Date.parse(parsed.loggedInAt);
      const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
      if (!Number.isFinite(issuedAt) || Date.now() - issuedAt > maxAgeMs) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}
