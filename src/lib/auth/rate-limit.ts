import 'server-only';

import { prisma } from '@/lib/db';

/**
 * Database-backed rate limiter for server actions.
 *
 * Replaces the previous in-memory Map implementation. Using the database means
 * limits are enforced globally across all server instances (Vercel, Railway,
 * etc.) rather than per-process, so horizontal scaling does not multiply the
 * effective limit by the number of running pods.
 *
 * The same `auth_throttles` table used by the login throttle (throttle.ts) is
 * reused here so no migration is required.
 *
 * Fails OPEN on database errors — an infrastructure fault must not lock every
 * user out of the platform. Failures are logged loudly for operators.
 */

export interface RateLimitOptions {
  /** Maximum calls allowed inside one window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

export async function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = { limit: 50, windowMs: 60000 },
): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + options.windowMs);

  try {
    const record = await prisma.authThrottle.findUnique({ where: { key: identifier } });

    // First call or window expired — start a fresh window.
    if (!record || now.getTime() - record.windowStart.getTime() > options.windowMs) {
      await prisma.authThrottle.upsert({
        where: { key: identifier },
        update: { count: 1, windowStart: now, blockedUntil: null },
        create: { key: identifier, count: 1, windowStart: now },
      });
      return {
        success: true,
        limit: options.limit,
        remaining: options.limit - 1,
        reset: resetAt.getTime(),
      };
    }

    const nextCount = record.count + 1;

    if (nextCount > options.limit) {
      // Already over limit — update count but don't extend the window.
      await prisma.authThrottle.update({
        where: { key: identifier },
        data: { count: nextCount },
      });
      return {
        success: false,
        limit: options.limit,
        remaining: 0,
        reset: new Date(record.windowStart.getTime() + options.windowMs).getTime(),
      };
    }

    await prisma.authThrottle.update({
      where: { key: identifier },
      data: { count: nextCount },
    });

    return {
      success: true,
      limit: options.limit,
      remaining: options.limit - nextCount,
      reset: new Date(record.windowStart.getTime() + options.windowMs).getTime(),
    };
  } catch (error) {
    console.error('[rate-limit] database unavailable, failing open', { identifier, error });
    // Fail open: a DB outage must not block all users.
    return { success: true, limit: options.limit, remaining: options.limit, reset: resetAt.getTime() };
  }
}
