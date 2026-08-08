import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/discord-guild";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const isAdmin = await hasAdminRole(session.user.id);
  if (!isAdmin)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [totalChecks, totalUsers, flaggedChecks, guideViews] =
    await Promise.all([
      db
        .selectFrom("check_history")
        .select((eb) => eb.fn.countAll<number>().as("n"))
        .executeTakeFirst(),
      db
        .selectFrom("user")
        .select((eb) => eb.fn.countAll<number>().as("n"))
        .executeTakeFirst(),
      db
        .selectFrom("check_history")
        .select((eb) => eb.fn.countAll<number>().as("n"))
        .where("verdict", "=", "flagged")
        .executeTakeFirst(),
      db
        .selectFrom("guide_view")
        .select(["guideSlug", (eb) => eb.fn.countAll<number>().as("views")])
        .groupBy("guideSlug")
        .orderBy("views", "desc")
        .limit(10)
        .execute(),
    ]);

  // Checks per day (last 7 days)
  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const recentChecks = await db
    .selectFrom("check_history")
    .select(["createdAt"])
    .where("createdAt", ">=", sevenDaysAgo)
    .execute();

  const byDay: Record<string, number> = {};
  for (const row of recentChecks) {
    const day = (row as any).createdAt.slice(0, 10);
    byDay[day] = (byDay[day] ?? 0) + 1;
  }

  return NextResponse.json({
    totalChecks: Number(totalChecks?.n ?? 0),
    totalUsers: Number(totalUsers?.n ?? 0),
    flaggedChecks: Number(flaggedChecks?.n ?? 0),
    guideViews,
    checksByDay: byDay,
  });
}
