/**
 * Minimal Upstash Redis REST client. Upstash's REST API accepts a command
 * array as a JSON body (e.g. ["SET", "key", "value"]) over plain HTTPS, so
 * no Redis client library or persistent TCP connection is needed — ideal
 * for serverless functions. See lib/store.ts for why this exists.
 *
 * Vercel's "Connect Store" flow for an Upstash-backed database injects
 * `KV_REST_API_URL`/`KV_REST_API_TOKEN` (the legacy Vercel KV naming), not
 * `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` (Upstash's own naming
 * when you create a database directly on upstash.com). Both point at the
 * same REST API, so accept either pair rather than forcing one naming
 * convention on however the database was provisioned.
 */

const REST_URL = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

export const upstashConfigured = Boolean(REST_URL && REST_TOKEN);

export async function redisCommand<T = unknown>(command: (string | number)[]): Promise<T> {
  if (!REST_URL || !REST_TOKEN) {
    throw new Error(
      "Upstash Redis is not configured (set UPSTASH_REDIS_REST_URL/TOKEN or KV_REST_API_URL/TOKEN)",
    );
  }

  const res = await fetch(REST_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash command failed with status ${res.status}`);
  }

  const json = (await res.json()) as { result: T; error?: string };
  if (json.error) {
    throw new Error(`Upstash error: ${json.error}`);
  }
  return json.result;
}
