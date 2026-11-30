import { describe, it, expect, beforeEach } from "vitest";
import { checkRateLimit, resetRateLimitStore } from "./rate-limiter";

describe("Rate Limiter (lib/api/rate-limiter.ts)", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("allows initial requests under the limit", () => {
    const id = `test-client-${Date.now()}-1`;
    const res1 = checkRateLimit(id, 5, 60000);
    expect(res1.success).toBe(true);
    expect(res1.limit).toBe(5);
    expect(res1.remaining).toBe(4);

    const res2 = checkRateLimit(id, 5, 60000);
    expect(res2.success).toBe(true);
    expect(res2.remaining).toBe(3);
  });

  it("blocks requests once the threshold limit is reached", () => {
    const id = `test-client-${Date.now()}-2`;
    const limit = 3;

    for (let i = 0; i < limit; i++) {
      const res = checkRateLimit(id, limit, 60000);
      expect(res.success).toBe(true);
    }

    // Next request exceeds limit
    const blockedRes = checkRateLimit(id, limit, 60000);
    expect(blockedRes.success).toBe(false);
    expect(blockedRes.remaining).toBe(0);
    expect(blockedRes.resetMs).toBeGreaterThan(0);
  });

  it("isolates rate limits per client identifier", () => {
    const idA = `client-A-${Date.now()}`;
    const idB = `client-B-${Date.now()}`;

    checkRateLimit(idA, 2, 60000);
    checkRateLimit(idA, 2, 60000);
    const resA = checkRateLimit(idA, 2, 60000);
    expect(resA.success).toBe(false);

    // Client B should still have quota
    const resB = checkRateLimit(idB, 2, 60000);
    expect(resB.success).toBe(true);
    expect(resB.remaining).toBe(1);
  });

  it("resets rate limit store on resetRateLimitStore call", () => {
    const id = "test-reset-client";
    checkRateLimit(id, 1, 60000);
    expect(checkRateLimit(id, 1, 60000).success).toBe(false);

    resetRateLimitStore();
    expect(checkRateLimit(id, 1, 60000).success).toBe(true);
  });
});
