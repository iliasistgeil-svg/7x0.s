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

  const users = await db
    .selectFrom("user")
    .leftJoin("user_ban", "user_ban.userId", "user.id")
    .select([
      "user.id",
      "user.name",
      "user.image",
      "user.createdAt",
      "user_ban.reason as banReason",
      "user_ban.createdAt as bannedAt",
    ])
    .orderBy("user.createdAt", "desc")
    .execute();

  return NextResponse.json(users);
}
