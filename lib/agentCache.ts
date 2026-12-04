import { createHash } from "crypto";

/**
 * Tiny in-process response cache for the agent feature. Keeps the demo
 * "super efficient": identical (prompt, mode) pairs — e.g. re-rendering the
 * same dashboard, or regenerating a path whose steps didn't actually change
 * — don't re-pay LLM latency or cost. Scoped to the process lifetime; there
 * is no need for a persisted cache in a local hackathon demo.
 */

interface CacheEntry {
  value: string;
  expiresAt: number;
}

const TTL_MS = 10 * 60 * 1000; // 10 minutes: long enough to dedupe repeat calls within one session
const MAX_ENTRIES = 50;

const cache = new Map<string, CacheEntry>();

export function cacheKey(parts: string[]): string {
  return createHash("sha256").update(parts.join("\u0000")).digest("hex");
}

export function getCached(key: string): string | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return entry.value;
}

export function setCached(key: string, value: string): void {
  if (cache.size >= MAX_ENTRIES) {
    // Map preserves insertion order, so the first key is the oldest one.
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + TTL_MS });
}
