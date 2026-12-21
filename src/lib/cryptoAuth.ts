import crypto from 'node:crypto';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || !password) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hashHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export function generateOtpCode(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

function getOtpSecret(): string {
  if (process.env.AUTH_SECRET) {
    return process.env.AUTH_SECRET;
  }
  if (process.env.CLERK_SECRET_KEY) {
    return crypto
      .createHash('sha256')
      .update(`loksetu-otp:${process.env.CLERK_SECRET_KEY}`)
      .digest('hex');
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET environment variable must be set in production.');
  }
  return 'loksetu-dev-only-secret-do-not-use-in-prod';
}

export function normalizeIdentifier(identifier: string, channel: 'email' | 'phone'): string {
  const trimmed = identifier.trim();
  if (channel === 'email') {
    return trimmed.toLowerCase();
  }
  const digits = trimmed.replace(/\D/g, '');
  const last10 = digits.slice(-10);
  return `+91${last10}`;
}

export function hashOtp(normalizedIdentifier: string, code: string): string {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`${normalizedIdentifier}:${code.trim()}`)
    .digest('hex');
}

export function verifyOtpHash(normalizedIdentifier: string, code: string, storedHash: string): boolean {
  const candidate = Buffer.from(hashOtp(normalizedIdentifier, code), 'hex');
  const stored = Buffer.from(storedHash, 'hex');
  if (candidate.length !== stored.length) return false;
  return crypto.timingSafeEqual(candidate, stored);
}
