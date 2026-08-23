/**
 * FitUs API Rate Limiter
 * ────────────────────────────────────────────────────────────────────────────
 * Uses Upstash Redis when UPSTASH_REDIS_REST_URL is configured.
 * Falls back to an in-memory Map (dev/test only — NOT suitable for multi-instance).
 *
 * Limits:
 *   - voice-log:  20 requests per user per hour
 *   - coach:      50 requests per user per hour
 *   - default:    200 requests per user per hour
 */

import { NextRequest, NextResponse } from 'next/server';

// ─── Limit Configs ────────────────────────────────────────────────────────────

export type LimitTier = 'voice-log' | 'coach' | 'default';

const LIMITS: Record<LimitTier, { requests: number; windowMs: number }> = {
  'voice-log': { requests: 20,  windowMs: 60 * 60 * 1000 },   // 20/hour
  'coach':     { requests: 50,  windowMs: 60 * 60 * 1000 },   // 50/hour
  'default':   { requests: 200, windowMs: 60 * 60 * 1000 },   // 200/hour
};

// ─── In-Memory Fallback (single-instance only) ────────────────────────────────

interface MemoryEntry {
  count: number;
  resetAt: number;
}

const memoryStore = new Map<string, MemoryEntry>();

// Cleanup stale entries every 10 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of memoryStore.entries()) {
      if (entry.resetAt < now) memoryStore.delete(key);
    }
  }, 10 * 60 * 1000);
}

// ─── Upstash Redis Rate Limiter ───────────────────────────────────────────────

async function checkUpstashLimit(
  key: string,
  limit: { requests: number; windowMs: number }
): Promise<{ success: boolean; remaining: number; resetAt: number }> {
  // Lazy-import to avoid crashing if @upstash/redis not installed
  const { Redis } = await import('@upstash/redis');

  const redis = Redis.fromEnv();
  const windowSecs = Math.floor(limit.windowMs / 1000);
  const now = Math.floor(Date.now() / 1000);
  const windowKey = `ratelimit:${key}:${Math.floor(now / windowSecs)}`;

  const count = await redis.incr(windowKey);
  if (count === 1) {
    await redis.expire(windowKey, windowSecs);
  }

  const resetAt = (Math.floor(now / windowSecs) + 1) * windowSecs * 1000;
  const remaining = Math.max(0, limit.requests - count);
  return { success: count <= limit.requests, remaining, resetAt };
}

// ─── In-Memory Fallback ───────────────────────────────────────────────────────

function checkMemoryLimit(
  key: string,
  limit: { requests: number; windowMs: number }
): { success: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = memoryStore.get(key);

  if (!entry || entry.resetAt < now) {
    const resetAt = now + limit.windowMs;
    memoryStore.set(key, { count: 1, resetAt });
    return { success: true, remaining: limit.requests - 1, resetAt };
  }

  entry.count += 1;
  const remaining = Math.max(0, limit.requests - entry.count);
  return { success: entry.count <= limit.requests, remaining, resetAt: entry.resetAt };
}

// ─── Public: checkRateLimit ───────────────────────────────────────────────────

export async function checkRateLimit(
  userId: string,
  tier: LimitTier = 'default'
): Promise<{ success: boolean; remaining: number; resetAt: number }> {
  const key = `${tier}:${userId}`;
  const limit = LIMITS[tier];

  const hasUpstash =
    !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

  if (hasUpstash) {
    try {
      return await checkUpstashLimit(key, limit);
    } catch {
      // Fail open (allow request) if Redis is temporarily unavailable
      console.warn('[rate-limit] Upstash Redis unavailable — falling back to in-memory');
    }
  }

  return checkMemoryLimit(key, limit);
}

// ─── Middleware Helper: rateLimitResponse ────────────────────────────────────

export function rateLimitResponse(remaining: number, resetAt: number): NextResponse {
  return NextResponse.json(
    {
      error: 'Too many requests. Please slow down.',
      remaining,
      resetAt: new Date(resetAt).toISOString(),
    },
    {
      status: 429,
      headers: {
        'X-RateLimit-Remaining': String(remaining),
        'X-RateLimit-Reset': String(resetAt),
        'Retry-After': String(Math.ceil((resetAt - Date.now()) / 1000)),
      },
    }
  );
}

// ─── Helper: extractUserId from request header (set by middleware) ────────────

export function extractUserId(req: NextRequest): string | null {
  // Middleware sets this from verified Supabase session
  return req.headers.get('x-user-id') ?? null;
}
