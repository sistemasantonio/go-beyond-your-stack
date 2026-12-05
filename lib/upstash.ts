/**
 * Minimal Upstash Redis REST client. Upstash's REST API accepts a command
 * array as a JSON body (e.g. ["SET", "key", "value"]) over plain HTTPS, so
 * no Redis client library or persistent TCP connection is needed — ideal
 * for serverless functions. See lib/store.ts for why this exists.
 */

const REST_URL = process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export const upstashConfigured = Boolean(REST_URL && REST_TOKEN);

export async function redisCommand<T = unknown>(command: (string | number)[]): Promise<T> {
  if (!REST_URL || !REST_TOKEN) {
    throw new Error("Upstash Redis is not configured (UPSTASH_REDIS_REST_URL/TOKEN missing)");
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
