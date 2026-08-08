import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { xpEarned, correct, total } = await request.json();
  if (typeof xpEarned !== "number" || typeof correct !== "number" || typeof total !== "number") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const existing = await db
    .selectFrom("quiz_score")
    .select(["xp", "correct", "total"])
    .where("userId", "=", session.user.id)
    .executeTakeFirst();

  if (existing) {
    await db
      .updateTable("quiz_score")
      .set({
        xp: existing.xp + xpEarned,
        correct: existing.correct + correct,
        total: existing.total + total,
        updatedAt: new Date().toISOString(),
      })
      .where("userId", "=", session.user.id)
      .execute();
  } else {
    await db
      .insertInto("quiz_score")
      .values({
        userId: session.user.id,
        xp: xpEarned,
        correct,
        total,
        updatedAt: new Date().toISOString(),
      })
      .execute();
  }

  const updated = await db
    .selectFrom("quiz_score")
    .select(["xp", "correct", "total"])
    .where("userId", "=", session.user.id)
    .executeTakeFirstOrThrow();

  return NextResponse.json({ ok: true, ...updated });
}
