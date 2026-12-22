import { describe, expect, it } from "vitest";
import { clientKey, DailyLimiter, limitFromEnv } from "./rate-limit";

describe("DailyLimiter", () => {
  it("lets a visitor use their daily allowance, then says no", () => {
    const limiter = new DailyLimiter(2, 100);
    expect(limiter.take("a")).toEqual({ allowed: true, remaining: 1 });
    expect(limiter.take("a")).toEqual({ allowed: true, remaining: 0 });
    expect(limiter.take("a")).toEqual({ allowed: false, remaining: 0, reason: "user" });
    expect(limiter.take("b").allowed).toBe(true);
  });

  it("stops everyone once the server-wide cap is reached", () => {
    const limiter = new DailyLimiter(5, 2);
    limiter.take("a");
    limiter.take("b");
    expect(limiter.take("c")).toEqual({ allowed: false, remaining: 0, reason: "global" });
    expect(limiter.remaining("c")).toBe(0);
  });

  it("starts fresh on the next UTC day", () => {
    let now = new Date("2026-12-22T23:59:00Z");
    const limiter = new DailyLimiter(1, 10, () => now);
    limiter.take("a");
    expect(limiter.take("a").allowed).toBe(false);

    now = new Date("2026-12-23T00:00:01Z");
    expect(limiter.take("a").allowed).toBe(true);
  });

  it("gives a use back after a refund", () => {
    const limiter = new DailyLimiter(1, 10);
    limiter.take("a");
    limiter.refund("a");
    expect(limiter.remaining("a")).toBe(1);
  });
});

describe("clientKey", () => {
  it("uses the first address in x-forwarded-for", () => {
    expect(clientKey(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });

  it("falls back to x-real-ip, then to a shared key", () => {
    expect(clientKey(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientKey(new Headers())).toBe("anonymous");
  });
});

describe("limitFromEnv", () => {
  it("accepts whole numbers and falls back otherwise", () => {
    expect(limitFromEnv("10", 5)).toBe(10);
    expect(limitFromEnv("0", 5)).toBe(0);
    expect(limitFromEnv("abc", 5)).toBe(5);
    expect(limitFromEnv(undefined, 5)).toBe(5);
    expect(limitFromEnv("-1", 5)).toBe(5);
  });
});
