import { Redis } from "@upstash/redis";

export type Changelog = {
  id: string;
  version: string;
  title: string;
  content: string;
  date: string;
};

function redis() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token)
    throw new Error(
      "KV_REST_API_URL and KV_REST_API_TOKEN are required for changelogs",
    );
  return new Redis({ url, token });
}

const KEY = "changelogs";
const LOCK_KEY = "changelogs:lock";
const LOCK_TTL = 10;

async function withLock<T>(r: Redis, fn: () => Promise<T>): Promise<T> {
  const acquired = await r.set(LOCK_KEY, "1", { nx: true, ex: LOCK_TTL });
  if (!acquired) throw new Error("Changelog write already in progress, retry");
  try {
    return await fn();
  } finally {
    await r.del(LOCK_KEY);
  }
}

export async function getChangelogs(): Promise<Changelog[]> {
  const data = await redis().get<Changelog[]>(KEY);
  return (data as Changelog[] | null) ?? [];
}

export async function upsertChangelog(entry: Changelog): Promise<void> {
  const r = redis();
  await withLock(r, async () => {
    const all = (await r.get<Changelog[]>(KEY)) ?? [];
    const idx = all.findIndex((c) => c.id === entry.id);
    if (idx >= 0) all[idx] = entry;
    else all.unshift(entry);
    await r.set(KEY, all);
  });
}

export async function deleteChangelog(id: string): Promise<void> {
  const r = redis();
  await withLock(r, async () => {
    const all = (await r.get<Changelog[]>(KEY)) ?? [];
    await r.set(
      KEY,
      all.filter((c) => c.id !== id),
    );
  });
}
