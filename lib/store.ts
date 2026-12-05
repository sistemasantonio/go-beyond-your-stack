import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { ProfileRecord, StoreData } from "./types";
import { redisCommand, upstashConfigured } from "./upstash";

/**
 * Two storage backends behind the same four exported functions:
 *
 * - Upstash Redis (used whenever UPSTASH_REDIS_REST_URL/TOKEN are set): the
 *   durable option for a deployed, multi-instance serverless host. Each
 *   Vercel invocation can land on a different instance with its own
 *   filesystem, so file-based storage alone is not reliable there — see
 *   decision D10.
 * - A local JSON file (the original, zero-setup option): used whenever
 *   Upstash isn't configured, which covers local development, CI, and a
 *   from-scratch clone a judge runs with just `npm install && npm run dev`.
 *   On a serverless host without Upstash configured, this still falls back
 *   to `os.tmpdir()` so the app doesn't crash outright, but data may not be
 *   visible across instances (decision D9) — configure Upstash to fix that.
 */

const REDIS_PROFILE_INDEX_KEY = "gbys:profiles:index";
function redisProfileKey(id: string): string {
  return `gbys:profile:${id}`;
}

async function getProfileRecordRedis(id: string): Promise<ProfileRecord | undefined> {
  const raw = await redisCommand<string | null>(["GET", redisProfileKey(id)]);
  return raw ? (JSON.parse(raw) as ProfileRecord) : undefined;
}

async function listProfilesRedis(): Promise<ProfileRecord[]> {
  const ids = await redisCommand<string[]>(["SMEMBERS", REDIS_PROFILE_INDEX_KEY]);
  if (!ids || ids.length === 0) return [];
  const records = await Promise.all(ids.map((id) => getProfileRecordRedis(id)));
  return records.filter((r): r is ProfileRecord => r !== undefined);
}

async function saveProfileRecordRedis(record: ProfileRecord): Promise<void> {
  await redisCommand(["SET", redisProfileKey(record.profile.id), JSON.stringify(record)]);
  await redisCommand(["SADD", REDIS_PROFILE_INDEX_KEY, record.profile.id]);
}

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "go-beyond-your-stack-data")
  : path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

async function ensureFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    const empty: StoreData = { profiles: {} };
    await fs.writeFile(DATA_FILE, JSON.stringify(empty, null, 2), "utf-8");
  }
}

// Read-modify-write with an in-process write queue: enough to avoid lost
// updates within a single process, which is all the JSON-file backend needs
// to promise (see decision D2).
let writeQueue: Promise<unknown> = Promise.resolve();

async function readJsonStore(): Promise<StoreData> {
  await ensureFile();
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  try {
    return JSON.parse(raw) as StoreData;
  } catch {
    return { profiles: {} };
  }
}

async function writeJsonStore(data: StoreData): Promise<void> {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  writeQueue = result.catch(() => undefined);
  return result;
}

async function getProfileRecordJsonFile(id: string): Promise<ProfileRecord | undefined> {
  const store = await readJsonStore();
  return store.profiles[id];
}

async function listProfilesJsonFile(): Promise<ProfileRecord[]> {
  const store = await readJsonStore();
  return Object.values(store.profiles);
}

async function saveProfileRecordJsonFile(record: ProfileRecord): Promise<void> {
  await enqueue(async () => {
    const store = await readJsonStore();
    store.profiles[record.profile.id] = record;
    await writeJsonStore(store);
  });
}

export async function getProfileRecord(id: string): Promise<ProfileRecord | undefined> {
  return upstashConfigured ? getProfileRecordRedis(id) : getProfileRecordJsonFile(id);
}

export async function listProfiles(): Promise<ProfileRecord[]> {
  return upstashConfigured ? listProfilesRedis() : listProfilesJsonFile();
}

export async function saveProfileRecord(record: ProfileRecord): Promise<void> {
  return upstashConfigured ? saveProfileRecordRedis(record) : saveProfileRecordJsonFile(record);
}
