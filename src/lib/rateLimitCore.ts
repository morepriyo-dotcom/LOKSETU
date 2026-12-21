export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
}

interface RateLimitBucket {
  timestamps: number[];
}

const buckets = new Map<string, RateLimitBucket>();

export function checkRateLimitInMemory(
  key: string,
  options: { limit: number; windowMs: number }
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - options.windowMs;
  const existing = buckets.get(key);
  const recent = (existing?.timestamps || []).filter((ts) => ts > cutoff);

  if (recent.length >= options.limit) {
    const oldest = recent[0] ?? now;
    const resetInSeconds = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
    buckets.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0, resetInSeconds };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });

  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.every((ts) => ts <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, options.limit - recent.length),
    resetInSeconds: Math.ceil(options.windowMs / 1000),
  };
}

export async function checkRateLimit(
  key: string,
  options: { limit: number; windowMs: number },
  fetchImpl: typeof fetch = fetch
): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const windowSeconds = Math.max(1, Math.ceil(options.windowMs / 1000));
      const redisKey = `rl:${key}`;
      const response = await fetchImpl(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', redisKey],
          ['EXPIRE', redisKey, windowSeconds, 'NX'],
          ['TTL', redisKey],
        ]),
      });

      if (response.ok) {
        const data = (await response.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 1);
        const ttl = Number(data?.[2]?.result ?? windowSeconds);
        const resetInSeconds = ttl > 0 ? ttl : windowSeconds;
        return {
          allowed: count <= options.limit,
          remaining: Math.max(0, options.limit - count),
          resetInSeconds,
        };
      }
    } catch {
      // Fall back to in-memory limiter if Redis is temporarily unreachable
    }
  }

  return checkRateLimitInMemory(key, options);
}
