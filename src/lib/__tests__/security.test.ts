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
