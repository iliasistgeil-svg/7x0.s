import { db } from "./db";

// ─── Progress ─────────────────────────────────────────────────────────────────

export async function getProgress(userId: string): Promise<string[]> {
  const rows = await db
    .selectFrom("guide_progress")
    .select("guideSlug")
    .where("userId", "=", userId)
    .execute();
  return rows.map((r: any) => r.guideSlug);
}

export async function markComplete(
  userId: string,
  guideSlug: string,
): Promise<void> {
  await db
    .insertInto("guide_progress")
    .values({
      id: crypto.randomUUID(),
      userId,
      guideSlug,
      completedAt: new Date().toISOString(),
    })
    .onConflict((oc) => oc.columns(["userId", "guideSlug"]).doNothing())
    .execute();
}

export async function markIncomplete(
  userId: string,
  guideSlug: string,
): Promise<void> {
  await db
    .deleteFrom("guide_progress")
    .where("userId", "=", userId)
    .where("guideSlug", "=", guideSlug)
    .execute();
}

// ─── Bookmarks ────────────────────────────────────────────────────────────────

export async function getBookmarks(userId: string): Promise<string[]> {
  const rows = await db
    .selectFrom("bookmark")
    .select("guideSlug")
    .where("userId", "=", userId)
    .orderBy("createdAt", "desc")
    .execute();
  return rows.map((r: any) => r.guideSlug);
}

export async function toggleBookmark(
  userId: string,
  guideSlug: string,
): Promise<boolean> {
  const existing = await db
    .selectFrom("bookmark")
    .select("id")
    .where("userId", "=", userId)
    .where("guideSlug", "=", guideSlug)
    .executeTakeFirst();

  if (existing) {
    await db
      .deleteFrom("bookmark")
      .where("id", "=", (existing as any).id)
      .execute();
    return false;
  }
  await db
    .insertInto("bookmark")
    .values({
      id: crypto.randomUUID(),
      userId,
      guideSlug,
      createdAt: new Date().toISOString(),
    })
    .execute();
  return true;
}

// ─── Comments ─────────────────────────────────────────────────────────────────

export type GuideComment = {
  id: string;
  userId: string;
  userName: string | null;
  userImage: string | null;
  guideSlug: string;
  body: string;
  createdAt: string;
};

export async function getComments(guideSlug: string): Promise<GuideComment[]> {
  const rows = await db
    .selectFrom("guide_comment")
    .innerJoin("user", "user.id", "guide_comment.userId")
    .select([
      "guide_comment.id",
      "guide_comment.userId",
      "user.name as userName",
      "user.image as userImage",
      "guide_comment.guideSlug",
      "guide_comment.body",
      "guide_comment.createdAt",
    ])
    .where("guide_comment.guideSlug", "=", guideSlug)
    .orderBy("guide_comment.createdAt", "asc")
    .execute();
  return rows as GuideComment[];
}

export async function addComment(
  userId: string,
  guideSlug: string,
  body: string,
): Promise<GuideComment> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await db
    .insertInto("guide_comment")
    .values({ id, userId, guideSlug, body, createdAt })
    .execute();
  const user = await db
    .selectFrom("user")
    .select(["name", "image"])
    .where("id", "=", userId)
    .executeTakeFirst();
  return {
    id,
    userId,
    userName: (user as any)?.name ?? null,
    userImage: (user as any)?.image ?? null,
    guideSlug,
    body,
    createdAt,
  };
}

export async function deleteComment(id: string, userId: string): Promise<void> {
  await db
    .deleteFrom("guide_comment")
    .where("id", "=", id)
    .where("userId", "=", userId)
    .execute();
}

// ─── Reactions ────────────────────────────────────────────────────────────────

export type ReactionSummary = {
  helpful: number;
  notHelpful: number;
  mine: boolean | null;
};

export async function getReactions(
  guideSlug: string,
  userId: string,
): Promise<ReactionSummary> {
  const rows = await db
    .selectFrom("guide_reaction")
    .select(["helpful", "userId"])
    .where("guideSlug", "=", guideSlug)
    .execute();
  const helpful = rows.filter((r: any) => r.helpful === 1).length;
  const notHelpful = rows.filter((r: any) => r.helpful === 0).length;
  const mine = rows.find((r: any) => r.userId === userId);
  return {
    helpful,
    notHelpful,
    mine: mine ? (mine as any).helpful === 1 : null,
  };
}

export async function setReaction(
  userId: string,
  guideSlug: string,
  helpful: boolean,
): Promise<void> {
  await db
    .insertInto("guide_reaction")
    .values({ userId, guideSlug, helpful: helpful ? 1 : 0 })
    .onConflict((oc) =>
      oc
        .columns(["userId", "guideSlug"])
        .doUpdateSet({ helpful: helpful ? 1 : 0 }),
    )
    .execute();
}

export async function removeReaction(
  userId: string,
  guideSlug: string,
): Promise<void> {
  await db
    .deleteFrom("guide_reaction")
    .where("userId", "=", userId)
    .where("guideSlug", "=", guideSlug)
    .execute();
}

// ─── Views ────────────────────────────────────────────────────────────────────

export async function recordView(
  userId: string,
  guideSlug: string,
): Promise<void> {
  await db
    .insertInto("guide_view")
    .values({
      id: crypto.randomUUID(),
      userId,
      guideSlug,
      viewedAt: new Date().toISOString(),
    })
    .execute();
}
