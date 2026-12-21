const CONTROL_CHARS_SINGLE_LINE = /[\u0000-\u001F\u007F]/g;
const CONTROL_CHARS_MULTILINE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function sanitizeSingleLine(value: unknown, maxLength = 200): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS_SINGLE_LINE, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeMultiline(value: unknown, maxLength = 4000): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS_MULTILINE, '').trim().slice(0, maxLength);
}

export function sanitizeEmail(value: unknown): string | null {
  const cleaned = sanitizeSingleLine(value, 254).toLowerCase();
  if (!cleaned) return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(cleaned) ? cleaned : null;
}

export function sanitizePhone(value: unknown): string | null {
  const cleaned = sanitizeSingleLine(value, 24);
  if (!cleaned) return null;
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return null;
  return cleaned;
}

export function sanitizePincode(value: unknown): string {
  const digits = sanitizeSingleLine(value, 10).replace(/\D/g, '');
  return /^\d{6}$/.test(digits) ? digits : '';
}

export function sanitizeAvatarUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  // Allow safe raster data URIs (block SVG to prevent script injection)
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 750_000 ? trimmed : undefined;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 1024);
    }
  } catch {
    return undefined;
  }

  return undefined;
}
