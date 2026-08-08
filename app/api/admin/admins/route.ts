import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { isSuperAdmin } from "@/lib/discord-guild";

async function assertSuper() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const ok = await isSuperAdmin(session.user.id);
  return ok ? session : null;
}

export async function GET() {
  const session = await assertSuper();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db
    .selectFrom("admin_role")
    .innerJoin("user", "user.id", "admin_role.userId")
    .select([
      "admin_role.id",
      "admin_role.userId",
      "admin_role.permissions",
      "admin_role.addedAt",
      "user.name",
      "user.image",
    ])
    .orderBy("admin_role.addedAt", "desc")
    .execute();

  return NextResponse.json(
    rows.map((r) => ({
      ...r,
      permissions: JSON.parse(r.permissions as string),
    })),
  );
}

export async function POST(req: Request) {
  const session = await assertSuper();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { userId, permissions } = await req.json();
  if (!userId || !Array.isArray(permissions)) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  // Make sure user exists
  const user = await db
    .selectFrom("user")
    .select("id")
    .where("id", "=", userId)
    .executeTakeFirst();
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await db
    .insertInto("admin_role")
    .values({
      id: crypto.randomUUID(),
      userId,
      permissions: JSON.stringify(permissions),
      addedBy: session.user.id,
      addedAt: new Date().toISOString(),
    })
    .onConflict((oc) =>
      oc.column("userId").doUpdateSet({ permissions: JSON.stringify(permissions) }),
    )
    .execute();

  return NextResponse.json({ ok: true });
}
