import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/discord-guild";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const isAdmin = await hasAdminRole(session.user.id);
  if (!isAdmin)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { userId } = await params;
  const { reason } = await req.json();

  await db
    .insertInto("user_ban")
    .values({
      userId,
      adminId: session.user.id,
      reason: reason ?? null,
      createdAt: new Date().toISOString(),
    })
    .onConflict((oc) =>
      oc.column("userId").doUpdateSet({
        reason: reason ?? null,
        adminId: session.user.id,
        createdAt: new Date().toISOString(),
      }),
    )
    .execute();

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const isAdmin = await hasAdminRole(session.user.id);
  if (!isAdmin)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { userId } = await params;
  await db.deleteFrom("user_ban").where("userId", "=", userId).execute();
  return NextResponse.json({ ok: true });
}
