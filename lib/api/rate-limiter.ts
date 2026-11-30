/**
 * In-memory sliding-window rate limiter for Next.js Route Handlers.
 * Thread-safe for serverless/edge runtimes with automatic periodic cleanup.
 */

import { CACHE_CONFIG, SECURITY_CONFIG } from "@/lib/constants";

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitMap = new Map<string, RateLimitRecord>();
let lastCleanup = Date.now();

/**
 * Periodically removes expired timestamps and empty records to conserve memory.
 *
 * @param windowMs Rate limit window duration in milliseconds
 */
function performCleanup(windowMs: number): void {
  const now = Date.now();
  if (now - lastCleanup < CACHE_CONFIG.RATE_LIMIT_CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;

  const threshold = now - windowMs;
  for (const [key, record] of rateLimitMap.entries()) {
    record.timestamps = record.timestamps.filter((ts) => ts > threshold);
    if (record.timestamps.length === 0) {
      rateLimitMap.delete(key);
    }
  }
}

/**
 * Resets the in-memory rate limit store. Useful for testing environments.
 */
export function resetRateLimitStore(): void {
  rateLimitMap.clear();
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
}

/**
 * Check if a client identifier (e.g. IP or session key) has exceeded allowed request limits.
 *
 * @param identifier Client IP or session token
 * @param limit Maximum allowed requests per window (default from SECURITY_CONFIG)
 * @param windowMs Window duration in milliseconds (default from SECURITY_CONFIG)
 * @returns RateLimitResult with pass/fail status and remaining quota
 */
export function checkRateLimit(
  identifier: string,
  limit: number = SECURITY_CONFIG.RATE_LIMIT_MAX_REQUESTS,
  windowMs: number = SECURITY_CONFIG.RATE_LIMIT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  performCleanup(windowMs);

  let record = rateLimitMap.get(identifier);
  if (!record) {
    record = { timestamps: [] };
    rateLimitMap.set(identifier, record);
  }

  const windowStart = now - windowMs;
  record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

  if (record.timestamps.length >= limit) {
    const oldestTimestamp = record.timestamps[0] ?? now;
    const resetMs = Math.max(0, oldestTimestamp + windowMs - now);
    return {
      success: false,
      limit,
      remaining: 0,
      resetMs,
    };
  }

  record.timestamps.push(now);
  return {
    success: true,
    limit,
    remaining: limit - record.timestamps.length,
    resetMs: windowMs,
  };
}
