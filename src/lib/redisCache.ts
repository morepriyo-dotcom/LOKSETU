const memoryCache = new Map<string, { value: string; expiresAt: number }>();

/**
 * Reads a JSON value from Upstash Redis REST (when configured) or in-memory TTL cache.
 */
export async function getCachedJson<T>(
  key: string,
  fetchImpl: typeof fetch = fetch
): Promise<T | null> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const res = await fetchImpl(`${redisUrl}/get/${encodeURIComponent(key)}`, {
        headers: { Authorization: `Bearer ${redisToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        if (typeof data.result === 'string' && data.result.length > 0) {
          return JSON.parse(data.result) as T;
        }
        return null;
      }
    } catch {
      // Fallback to in-memory cache
    }
  }

  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  try {
    return JSON.parse(entry.value) as T;
  } catch {
    return null;
  }
}

/**
 * Stores a JSON value in Upstash Redis REST (with EX TTL) or in-memory cache.
 */
export async function setCachedJson<T>(
  key: string,
  value: T,
  ttlSeconds = 30,
  fetchImpl: typeof fetch = fetch
): Promise<void> {
  const serialized = JSON.stringify(value);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      await fetchImpl(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([['SET', key, serialized, 'EX', Math.max(1, ttlSeconds)]]),
      });
      return;
    } catch {
      // Fallback to in-memory cache
    }
  }

  memoryCache.set(key, {
    value: serialized,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });

  if (memoryCache.size > 500) {
    const now = Date.now();
    for (const [k, v] of memoryCache.entries()) {
      if (now > v.expiresAt) memoryCache.delete(k);
    }
  }
}

/**
 * Deletes one or more cache keys after a write mutation.
 */
export async function invalidateCacheKeys(
  keys: string[],
  fetchImpl: typeof fetch = fetch
): Promise<void> {
  if (keys.length === 0) return;

  for (const k of keys) {
    memoryCache.delete(k);
  }

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      await fetchImpl(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([['DEL', ...keys]]),
      });
    } catch {
      // Non-fatal
    }
  }
}
