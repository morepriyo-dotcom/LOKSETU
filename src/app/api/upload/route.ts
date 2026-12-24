import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedActor } from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import { sanitizeSingleLine } from '@/lib/sanitize';

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const MAX_BYTES_OBJECT_STORAGE = 5 * 1024 * 1024; // 5 MB
const MAX_BYTES_INLINE_FALLBACK = 500 * 1024; // 500 KB

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(`upload:${getClientIp(request)}`, {
    limit: 20,
    windowMs: 60_000,
  });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  const authResult = await requireAuthenticatedActor();
  if (authResult.error) return authResult.error;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'File is required.' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed: PNG, JPG, WEBP, GIF, PDF.' },
        { status: 415 }
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES_OBJECT_STORAGE) {
      return NextResponse.json(
        { error: 'File size must be between 1 byte and 5 MB.' },
        { status: 413 }
      );
    }

    const safeName =
      sanitizeSingleLine(file.name, 100).replace(/[^a-zA-Z0-9._-]/g, '_') || 'evidence';
    const attachmentType = file.type === 'application/pdf' ? 'document' : 'image';
    const attachmentId = `att-${Date.now()}`;
    const uploadedAt = new Date().toISOString();

    const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
    if (blobToken) {
      const objectKey = `loksetu/${authResult.actor.userId}/${Date.now()}-${safeName}`;
      const uploadRes = await fetch(`https://blob.vercel-storage.com/${objectKey}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${blobToken}`,
          'Content-Type': file.type,
          'x-api-version': '7',
        },
        body: await file.arrayBuffer(),
      });

      if (uploadRes.ok) {
        const blobData = (await uploadRes.json()) as { url?: string };
        if (blobData.url) {
          return NextResponse.json({
            configured: true,
            stored: 'vercel-blob',
            attachment: {
              id: attachmentId,
              name: safeName,
              type: attachmentType,
              url: blobData.url,
              uploadedAt,
            },
          });
        }
      }
    }

    if (file.size > MAX_BYTES_INLINE_FALLBACK) {
      return NextResponse.json(
        { error: 'Configure BLOB_READ_WRITE_TOKEN for files larger than 500 KB.' },
        { status: 413 }
      );
    }

    const base64 = Buffer.from(await file.arrayBuffer()).toString('base64');
    return NextResponse.json({
      configured: false,
      stored: 'inline',
      attachment: {
        id: attachmentId,
        name: safeName,
        type: attachmentType,
        url: `data:${file.type};base64,${base64}`,
        uploadedAt,
      },
    });
  } catch (error) {
    console.error('POST /api/upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
