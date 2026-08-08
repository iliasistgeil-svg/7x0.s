import { db } from "./db";

export type CheckHistoryEntry = {
  id: string;
  userId: string;
  targetId: string;
  displayName: string | null;
  avatarUrl: string | null;
  verdict: "clean" | "flagged";
  exposeCount: number;
  customerCount: number;
  data: string;
  createdAt: string;
};

export async function getCheckHistory(
  userId: string,
  limit = 30,
): Promise<CheckHistoryEntry[]> {
  const rows = await db
    .selectFrom("check_history")
    .selectAll()
    .where("userId", "=", userId)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .execute();
  return rows as CheckHistoryEntry[];
}

export async function addCheckHistory(
  entry: Omit<CheckHistoryEntry, "id" | "createdAt">,
): Promise<CheckHistoryEntry> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await db
    .insertInto("check_history")
    .values({ id, ...entry, createdAt })
    .execute();
  return { id, ...entry, createdAt };
}

export async function deleteCheckHistoryEntry(
  id: string,
  userId: string,
): Promise<void> {
  await db
    .deleteFrom("check_history")
    .where("id", "=", id)
    .where("userId", "=", userId)
    .execute();
}

export async function clearCheckHistory(userId: string): Promise<void> {
  await db.deleteFrom("check_history").where("userId", "=", userId).execute();
}

export async function getCheckHistoryEntry(
  id: string,
): Promise<CheckHistoryEntry | null> {
  const row = await db
    .selectFrom("check_history")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();
  return (row as CheckHistoryEntry) ?? null;
}

// Leaderboard
export async function getLeaderboard(limit = 20) {
  const rows = await db
    .selectFrom("check_history")
    .innerJoin("user", "user.id", "check_history.userId")
    .select([
      "check_history.userId",
      "user.name",
      "user.image",
      (eb) => eb.fn.countAll<number>().as("totalChecks"),
      (eb) =>
        eb.fn
          .sum<number>(eb.ref("check_history.exposeCount"))
          .as("totalExposes"),
    ])
    .groupBy(["check_history.userId", "user.name", "user.image"])
    .orderBy("totalChecks", "desc")
    .limit(limit)
    .execute();
  return rows.map((r: any) => ({
    userId: r.userId,
    name: r.name as string | null,
    image: r.image as string | null,
    totalChecks: Number(r.totalChecks),
    totalExposes: Number(r.totalExposes),
  }));
}

// Shareable links
export async function createShareableCheck(checkId: string): Promise<string> {
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  ).toISOString();
  await db
    .insertInto("shareable_check")
    .values({ id, checkId, createdAt: new Date().toISOString(), expiresAt })
    .execute();
  return id;
}

export async function getShareableCheck(
  shareId: string,
): Promise<CheckHistoryEntry | null> {
  const share = await db
    .selectFrom("shareable_check")
    .selectAll()
    .where("id", "=", shareId)
    .executeTakeFirst();
  if (!share) return null;
  if (
    (share as any).expiresAt &&
    new Date((share as any).expiresAt) < new Date()
  )
    return null;
  return getCheckHistoryEntry((share as any).checkId);
}
