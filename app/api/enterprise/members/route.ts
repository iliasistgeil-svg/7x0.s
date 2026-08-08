import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import {
  getOwnedEnterprise,
  addEnterpriseMember,
  removeEnterpriseMember,
} from "@/lib/enterprise";

async function assertOwner() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const enterprise = await getOwnedEnterprise(session.user.id);
  return enterprise ? { session, enterprise } : null;
}

export async function POST(req: Request) {
  const ctx = await assertOwner();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { discordId, label } = await req.json();
  if (!discordId || !/^\d{17,20}$/.test(String(discordId)))
    return NextResponse.json(
      { error: "Valid Discord ID required" },
      { status: 400 },
    );
  await addEnterpriseMember(
    ctx.enterprise.id,
    String(discordId),
    label ?? null,
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const ctx = await assertOwner();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { memberId } = await req.json();
  if (!memberId)
    return NextResponse.json({ error: "memberId required" }, { status: 400 });
  await removeEnterpriseMember(String(memberId));
  return NextResponse.json({ ok: true });
}
