import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeSingleLine,
  sanitizeMultiline,
  sanitizeEmail,
  sanitizePhone,
  sanitizePincode,
  sanitizeAvatarUrl,
} from '../sanitize.ts';
import {
  hashPassword,
  verifyPassword,
  hashOtp,
  verifyOtpHash,
  normalizeIdentifier,
} from '../cryptoAuth.ts';
import { encodeSessionToken, decodeSessionToken } from '../sessionToken.ts';
import { checkRateLimit } from '../rateLimitCore.ts';
import { getCachedJson, setCachedJson, invalidateCacheKeys } from '../redisCache.ts';

describe('Input Sanitization & XSS Guard', () => {
  it('strips control characters and caps length', () => {
    assert.equal(sanitizeSingleLine('  Hello\u0000\nWorld  ', 20), 'Hello World');
    assert.equal(sanitizeMultiline('Line 1\nLine 2\u0007', 20), 'Line 1\nLine 2');
  });

  it('validates email, phone, and pincode', () => {
    assert.equal(sanitizeEmail('User@Example.COM '), 'user@example.com');
    assert.equal(sanitizeEmail('not-an-email'), null);
    assert.equal(sanitizePhone('+91 98480 22334'), '+91 98480 22334');
    assert.equal(sanitizePhone('12345'), null);
    assert.equal(sanitizePincode('500049'), '500049');
    assert.equal(sanitizePincode('5000'), '');
  });

  it('blocks javascript: and SVG data URI payloads in avatar URLs', () => {
    assert.equal(sanitizeAvatarUrl('javascript:alert(1)'), undefined);
    assert.equal(sanitizeAvatarUrl('data:image/svg+xml;base64,PHN2Zz4='), undefined);
    assert.equal(sanitizeAvatarUrl('https://example.com/avatar.png'), 'https://example.com/avatar.png');
  });
});

describe('Password & OTP Cryptography', () => {
  it('hashes and verifies passwords with scrypt', () => {
    const hash = hashPassword('StrongPass123!');
    assert.ok(hash.startsWith('scrypt$'));
    assert.equal(verifyPassword('StrongPass123!', hash), true);
    assert.equal(verifyPassword('WrongPass123!', hash), false);
  });

  it('hashes and verifies normalized OTPs', () => {
    const norm = normalizeIdentifier('9848022334', 'phone');
    assert.equal(norm, '+919848022334');
    const otpHash = hashOtp(norm, '482910');
    assert.equal(verifyOtpHash(norm, '482910', otpHash), true);
    assert.equal(verifyOtpHash(norm, '000000', otpHash), false);
  });
});

describe('Session Token Integrity & Expiry', () => {
  it('rejects tampered or expired session tokens', () => {
    const valid = encodeSessionToken({
      userId: 'usr-1',
      role: 'citizen',
      identifier: 'citizen@example.com',
      method: 'email',
      authMode: 'otp',
      loggedInAt: new Date().toISOString(),
    });
    assert.equal(decodeSessionToken(valid)?.userId, 'usr-1');

    const tampered = valid.slice(0, -4) + 'XXXX';
    assert.equal(decodeSessionToken(tampered), null);

    const expired = encodeSessionToken({
      userId: 'usr-1',
      role: 'citizen',
      identifier: 'citizen@example.com',
      method: 'email',
      authMode: 'otp',
      loggedInAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    });
    assert.equal(decodeSessionToken(expired), null);
  });
});

describe('Sliding-Window & Upstash Redis Rate Limiter', () => {
  it('enforces in-memory rate limit and returns reset time', async () => {
    const key = `mem-bucket-${Date.now()}`;
    const first = await checkRateLimit(key, { limit: 2, windowMs: 10_000 });
    const second = await checkRateLimit(key, { limit: 2, windowMs: 10_000 });
    const third = await checkRateLimit(key, { limit: 2, windowMs: 10_000 });

    assert.equal(first.allowed, true);
    assert.equal(second.allowed, true);
    assert.equal(third.allowed, false);
    assert.ok(third.resetInSeconds >= 1);
  });

  it('uses Upstash Redis REST pipeline when env vars are set', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://example-redis.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    try {
      let calledUrl = '';
      const mockFetch = (async (url: string | URL | Request) => {
        calledUrl = String(url);
        return new Response(
          JSON.stringify([{ result: 3 }, { result: 1 }, { result: 42 }]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }) as typeof fetch;

      const result = await checkRateLimit('api-test', { limit: 2, windowMs: 60_000 }, mockFetch);
      assert.equal(calledUrl, 'https://example-redis.upstash.io/pipeline');
      assert.equal(result.allowed, false);
      assert.equal(result.remaining, 0);
      assert.equal(result.resetInSeconds, 42);
    } finally {
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;
    }
  });
});

describe('Redis & In-Memory Cache Helper', () => {
  it('stores, reads, and invalidates JSON values in memory', async () => {
    const key = `cache:test:${Date.now()}`;
    await setCachedJson(key, { count: 42 }, 30);
    const hit = await getCachedJson<{ count: number }>(key);
    assert.deepEqual(hit, { count: 42 });

    await invalidateCacheKeys([key]);
    const miss = await getCachedJson<{ count: number }>(key);
    assert.equal(miss, null);
  });

  it('uses Upstash REST pipeline when configured', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://example-redis.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    try {
      const calls: string[] = [];
      const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
        const u = String(url);
        calls.push(`${u}:${String(init?.body || '')}`);
        if (u.includes('/get/')) {
          return new Response(
            JSON.stringify({ result: JSON.stringify({ ok: true }) }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify([{ result: 'OK' }]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }) as typeof fetch;

      await setCachedJson('cache:remote', { ok: true }, 30, mockFetch);
      const hit = await getCachedJson<{ ok: boolean }>('cache:remote', mockFetch);
      await invalidateCacheKeys(['cache:remote'], mockFetch);

      assert.deepEqual(hit, { ok: true });
      assert.equal(calls.length, 3);
      assert.ok(calls[0].includes('"SET"'));
      assert.ok(calls[1].includes('/get/cache%3Aremote'));
      assert.ok(calls[2].includes('"DEL"'));
    } finally {
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;
    }
  });
});
