import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // All quiz scores joined with user info
  const quizRows = await db
    .selectFrom("quiz_score")
    .innerJoin("user", "user.id", "quiz_score.userId")
    .select([
      "quiz_score.userId",
      "user.name",
      "user.image",
      "quiz_score.xp",
      "quiz_score.correct",
      "quiz_score.total",
    ])
    .orderBy("quiz_score.correct", "desc")
    .limit(20)
    .execute();

  // Check history stats per user
  const checkRows = await db
    .selectFrom("check_history")
    .select([
      "userId",
      (eb) => eb.fn.countAll<number>().as("totalChecks"),
      (eb) => eb.fn.sum<number>(eb.ref("exposeCount")).as("totalExposes"),
    ])
    .groupBy("userId")
    .execute();

  const checkMap = new Map(
    checkRows.map((r) => ({
      userId: r.userId,
      totalChecks: Number(r.totalChecks),
      totalExposes: Number(r.totalExposes),
    })).map((r) => [r.userId, r])
  );

  const enriched = quizRows.map((r) => ({
    userId: r.userId,
    name: r.name as string | null,
    image: r.image as string | null,
    quizXp: Number(r.xp),
    quizCorrect: Number(r.correct),
    quizTotal: Number(r.total),
    totalChecks: checkMap.get(r.userId)?.totalChecks ?? 0,
    totalExposes: checkMap.get(r.userId)?.totalExposes ?? 0,
  }));

  return NextResponse.json(enriched);
}
