import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const score = await db
    .selectFrom("quiz_score")
    .select(["xp", "correct", "total"])
    .where("userId", "=", session.user.id)
    .executeTakeFirst();

  return NextResponse.json(score ?? { xp: 0, correct: 0, total: 0 });
}
