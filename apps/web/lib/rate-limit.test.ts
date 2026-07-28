import { afterEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit, resetRateLimitStore } from "./rate-limit";

afterEach(() => {
  resetRateLimitStore();
  vi.useRealTimers();
});

describe("checkRateLimit", () => {
  it("allows requests under the limit", () => {
    for (let i = 0; i < 30; i++) {
      expect(checkRateLimit("wk_test:127.0.0.1")).toEqual({ allowed: true });
    }
  });

  it("blocks the 31st request within the window", () => {
    for (let i = 0; i < 30; i++) {
      checkRateLimit("wk_test:127.0.0.1");
    }
    const result = checkRateLimit("wk_test:127.0.0.1");
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.retryAfterSec).toBeGreaterThan(0);
    }
  });

  it("scopes limits per key", () => {
    for (let i = 0; i < 30; i++) {
      checkRateLimit("wk_a:1.2.3.4");
    }
    expect(checkRateLimit("wk_b:1.2.3.4")).toEqual({ allowed: true });
  });

  it("resets after the window elapses", () => {
    vi.useFakeTimers();
    const start = new Date("2026-07-28T12:00:00Z");
    vi.setSystemTime(start);

    for (let i = 0; i < 30; i++) {
      checkRateLimit("wk_test:127.0.0.1");
    }
    expect(checkRateLimit("wk_test:127.0.0.1").allowed).toBe(false);

    vi.setSystemTime(new Date(start.getTime() + 61_000));
    expect(checkRateLimit("wk_test:127.0.0.1")).toEqual({ allowed: true });
  });
});
