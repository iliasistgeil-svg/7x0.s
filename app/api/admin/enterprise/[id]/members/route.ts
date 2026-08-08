import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/discord-guild";
import {
  getEnterpriseMembers,
  addEnterpriseMember,
  removeEnterpriseMember,
} from "@/lib/enterprise";

async function assertAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return (await hasAdminRole(session.user.id)) ? session : null;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await assertAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const members = await getEnterpriseMembers(id);
  return NextResponse.json(members);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await assertAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const { discordId, label } = await req.json();
  if (!discordId || !/^\d{17,20}$/.test(String(discordId)))
    return NextResponse.json(
      { error: "Valid Discord ID required" },
      { status: 400 },
    );
  await addEnterpriseMember(id, String(discordId), label ?? null);
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  _ctx: { params: Promise<{ id: string }> },
) {
  if (!(await assertAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { memberId } = await req.json();
  if (!memberId)
    return NextResponse.json({ error: "memberId required" }, { status: 400 });
  await removeEnterpriseMember(String(memberId));
  return NextResponse.json({ ok: true });
}
