import { db } from "./db";

export type WhitelistEntry = {
  id: string;
  discordId: string;
  label: string | null;
  addedBy: string;
  addedAt: string;
};

export async function getWhitelist(): Promise<WhitelistEntry[]> {
  const rows = await db
    .selectFrom("whitelist")
    .selectAll()
    .orderBy("addedAt", "desc")
    .execute();
  return rows as WhitelistEntry[];
}

export async function addToWhitelist(
  discordId: string,
  addedBy: string,
  label?: string | null,
): Promise<void> {
  await db
    .insertInto("whitelist")
    .values({
      id: crypto.randomUUID(),
      discordId,
      label: label ?? null,
      addedBy,
      addedAt: new Date().toISOString(),
    })
    .onConflict((oc) =>
      oc.column("discordId").doUpdateSet({
        label: label ?? null,
        addedBy,
        addedAt: new Date().toISOString(),
      }),
    )
    .execute();
}

export async function removeFromWhitelist(id: string): Promise<void> {
  await db.deleteFrom("whitelist").where("id", "=", id).execute();
}

export async function isDiscordIdWhitelisted(
  discordId: string,
): Promise<boolean> {
  const row = await db
    .selectFrom("whitelist")
    .select("id")
    .where("discordId", "=", discordId)
    .executeTakeFirst();
  return !!row;
}
