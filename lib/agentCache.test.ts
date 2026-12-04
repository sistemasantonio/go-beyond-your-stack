import { afterEach, describe, expect, it, vi } from "vitest";
import { cacheKey, getCached, setCached } from "./agentCache";

describe("agentCache", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns undefined for a key that was never set", () => {
    expect(getCached(cacheKey(["never", "set"]))).toBeUndefined();
  });

  it("round-trips a cached value", () => {
    const key = cacheKey(["system", "user", "text"]);
    setCached(key, "hello");
    expect(getCached(key)).toBe("hello");
  });

  it("produces different keys for different inputs", () => {
    expect(cacheKey(["a"])).not.toBe(cacheKey(["b"]));
  });

  it("expires entries after the TTL", () => {
    vi.useFakeTimers();
    const key = cacheKey(["expiring-entry"]);
    setCached(key, "value");
    expect(getCached(key)).toBe("value");

    vi.advanceTimersByTime(11 * 60 * 1000); // past the 10-minute TTL
    expect(getCached(key)).toBeUndefined();
  });
});
