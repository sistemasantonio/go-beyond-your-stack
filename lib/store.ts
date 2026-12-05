import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { ProfileRecord, StoreData } from "./types";

/**
 * Serverless hosts (e.g. Vercel) ship a read-only filesystem except for
 * `os.tmpdir()`. Locally (and in CI) we keep using the repo's own `data/`
 * folder, which is human-inspectable and git-ignored. On a serverless host,
 * data written to tmp is not guaranteed to persist across invocations/across
 * instances — fine for a demo, not a substitute for a real database in
 * production. See decision D9.
 */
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

/**
 * Minimal JSON-file persistence. The hackathon demo runs as a single local
 * process, so a simple read-modify-write with an in-process write queue is
 * enough to avoid lost updates without pulling in a real database.
 */
let writeQueue: Promise<unknown> = Promise.resolve();

async function readStore(): Promise<StoreData> {
  await ensureFile();
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  try {
    return JSON.parse(raw) as StoreData;
  } catch {
    return { profiles: {} };
  }
}

async function writeStore(data: StoreData): Promise<void> {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function getProfileRecord(id: string): Promise<ProfileRecord | undefined> {
  const store = await readStore();
  return store.profiles[id];
}

export async function listProfiles(): Promise<ProfileRecord[]> {
  const store = await readStore();
  return Object.values(store.profiles);
}

export async function saveProfileRecord(record: ProfileRecord): Promise<void> {
  await enqueue(async () => {
    const store = await readStore();
    store.profiles[record.profile.id] = record;
    await writeStore(store);
  });
}
