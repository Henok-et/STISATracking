import 'server-only';

/**
 * Lightweight in-memory rate limiter for public API endpoints.
 *
 * Public APIs serve cached, published data and are open to anyone. This limiter
 * prevents a single client from hammering the server with requests. It is
 * deliberately separate from the database-backed auth throttle — public API
 * rate limiting does not need persistence across deploys or cross-instance
 * synchronisation, and hitting the database on every public GET would be worse
 * than the abuse it tries to prevent.
 *
 * In production, a CDN edge layer (Cloudflare, Vercel Edge) should sit in front
 * of these endpoints. This module is the defence-in-depth layer for cases where
 * the CDN is bypassed or not yet configured.
 */

interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

const buckets = new Map<string, TokenBucket>();

/** Maximum entries in the map before we prune stale entries. */
const MAX_BUCKETS = 10_000;
const PRUNE_AGE_MS = 10 * 60 * 1000; // 10 minutes

function prune(): void {
  if (buckets.size < MAX_BUCKETS) return;
  const cutoff = Date.now() - PRUNE_AGE_MS;
  for (const [key, bucket] of buckets) {
    if (bucket.lastRefill < cutoff) buckets.delete(key);
  }
}

export interface ApiRateLimitOptions {
  /** Maximum requests per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

const DEFAULT_OPTIONS: ApiRateLimitOptions = { limit: 60, windowMs: 60_000 };

/**
 * Checks whether the given key (typically an IP address) is within its rate
 * limit. Returns the remaining budget and a reset timestamp.
 */
export function checkApiRateLimit(
  key: string,
  options: ApiRateLimitOptions = DEFAULT_OPTIONS,
): { allowed: boolean; remaining: number; retryAfterMs: number } {
  prune();

  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket || now - bucket.lastRefill >= options.windowMs) {
    bucket = { tokens: options.limit - 1, lastRefill: now };
    buckets.set(key, bucket);
    return { allowed: true, remaining: bucket.tokens, retryAfterMs: 0 };
  }

  if (bucket.tokens <= 0) {
    const retryAfterMs = options.windowMs - (now - bucket.lastRefill);
    return { allowed: false, remaining: 0, retryAfterMs };
  }

  bucket.tokens -= 1;
  return { allowed: true, remaining: bucket.tokens, retryAfterMs: 0 };
}

/**
 * Returns a 429 response with a Retry-After header.
 */
export function tooManyRequests(retryAfterMs: number): Response {
  const retryAfterSeconds = Math.ceil(retryAfterMs / 1000);
  return Response.json(
    { error: 'Too many requests. Please try again later.' },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
        'X-RateLimit-Remaining': '0',
      },
    },
  );
}

/**
 * Extracts the client IP from a Request for rate-limiting purposes.
 */
export function clientIpFromRequest(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]!.trim();
  return request.headers.get('x-real-ip') ?? 'unknown';
}

