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

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const session = await assertSuper();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { userId } = await params;
  await db.deleteFrom("admin_role").where("userId", "=", userId).execute();
  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const session = await assertSuper();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { userId } = await params;
  const { permissions } = await req.json();
  if (!Array.isArray(permissions)) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  await db
    .updateTable("admin_role")
    .set({ permissions: JSON.stringify(permissions) })
    .where("userId", "=", userId)
    .execute();

  return NextResponse.json({ ok: true });
}
