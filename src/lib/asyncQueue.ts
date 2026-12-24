import { after } from 'next/server';

/**
 * Schedules a non-blocking background task after the HTTP response is sent
 * using Next.js `after()` (or Upstash QStash when QSTASH_TOKEN + destination URL are set).
 */
export function enqueueBackgroundTask(taskName: string, fn: () => Promise<void>): void {
  try {
    after(async () => {
      try {
        await fn();
      } catch (err) {
        console.warn(`[asyncQueue] Background task "${taskName}" failed:`, err);
      }
    });
  } catch {
    // Fallback if called outside Next.js request lifecycle
    void Promise.resolve()
      .then(fn)
      .catch((err) => console.warn(`[asyncQueue] Fallback task "${taskName}" failed:`, err));
  }
}

/**
 * Optionally publishes an HTTP webhook job to Upstash QStash when QSTASH_TOKEN is configured.
 */
export async function publishQStashJob(
  targetUrl: string,
  payload: unknown
): Promise<{ queued: boolean; provider: 'qstash' | 'inline' }> {
  const token = process.env.QSTASH_TOKEN;
  if (!token || !targetUrl) {
    return { queued: false, provider: 'inline' };
  }

  try {
    const res = await fetch(`https://qstash.upstash.io/v2/publish/${targetUrl}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    return { queued: res.ok, provider: 'qstash' };
  } catch {
    return { queued: false, provider: 'inline' };
  }
}
