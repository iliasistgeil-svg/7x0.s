import { db } from "./db";

export async function getSetting(key: string): Promise<string | null> {
  const row = await db
    .selectFrom("site_setting")
    .select("value")
    .where("key", "=", key)
    .executeTakeFirst();
  return (row as any)?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db
    .insertInto("site_setting")
    .values({ key, value })
    .onConflict((oc) => oc.column("key").doUpdateSet({ value }))
    .execute();
}

export async function isWhitelistEnforced(): Promise<boolean> {
  const val = await getSetting("whitelist_enforcement");
  return val === "true";
}
