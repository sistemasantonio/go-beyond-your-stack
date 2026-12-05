import { afterEach, describe, expect, it, vi } from "vitest";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  vi.unstubAllGlobals();
});

describe("redisCommand", () => {
  it("sends the command array as the request body with a bearer token", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ result: "OK" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    // Re-import with env vars set so the module reads a configured client.
    vi.resetModules();
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    const { redisCommand: freshRedisCommand } = await import("./upstash");

    const result = await freshRedisCommand(["SET", "key", "value"]);

    expect(result).toBe("OK");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.upstash.io",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer test-token" }),
        body: JSON.stringify(["SET", "key", "value"]),
      }),
    );
  });

  it("throws when Upstash responds with a non-OK status", async () => {
    vi.resetModules();
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }),
    );
    const { redisCommand: freshRedisCommand } = await import("./upstash");

    await expect(freshRedisCommand(["GET", "key"])).rejects.toThrow(/status 500/);
  });

  it("throws when Upstash responds with an error field", async () => {
    vi.resetModules();
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ error: "WRONGTYPE" }) }),
    );
    const { redisCommand: freshRedisCommand } = await import("./upstash");

    await expect(freshRedisCommand(["GET", "key"])).rejects.toThrow(/WRONGTYPE/);
  });
});

describe("redisCommand with Vercel KV-style env vars", () => {
  it("also works when configured via KV_REST_API_URL/TOKEN (Vercel's Connect Store naming)", async () => {
    vi.resetModules();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    process.env.KV_REST_API_URL = "https://example-kv.upstash.io";
    process.env.KV_REST_API_TOKEN = "kv-token";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ result: "PONG" }) }),
    );
    const { redisCommand: freshRedisCommand, upstashConfigured } = await import("./upstash");

    expect(upstashConfigured).toBe(true);
    await expect(freshRedisCommand(["PING"])).resolves.toBe("PONG");
  });
});

describe("redisCommand without configuration", () => {
  it("rejects clearly when env vars are missing", async () => {
    vi.resetModules();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    const { redisCommand: freshRedisCommand, upstashConfigured } = await import("./upstash");

    expect(upstashConfigured).toBe(false);
    await expect(freshRedisCommand(["GET", "key"])).rejects.toThrow(/not configured/);
  });
});
