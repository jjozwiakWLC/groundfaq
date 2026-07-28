/** In-memory sliding-window rate limiter (MVP single-instance). */

const DEFAULT_LIMIT = 30;
const DEFAULT_WINDOW_MS = 60_000;

type Bucket = { timestamps: number[] };

const buckets = new Map<string, Bucket>();

function pruneBucket(bucket: Bucket, windowStart: number): number[] {
  return bucket.timestamps.filter((t) => t > windowStart);
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSec: number };

export function checkRateLimit(
  key: string,
  limit = DEFAULT_LIMIT,
  windowMs = DEFAULT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  const bucket = buckets.get(key) ?? { timestamps: [] };
  const recent = pruneBucket(bucket, windowStart);

  if (recent.length >= limit) {
    const oldest = recent[0]!;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    bucket.timestamps = recent;
    buckets.set(key, bucket);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  bucket.timestamps = recent;
  buckets.set(key, bucket);
  return { allowed: true };
}

/** Visible for unit tests — clears all in-memory buckets. */
export function resetRateLimitStore(): void {
  buckets.clear();
}
