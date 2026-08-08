import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/discord-guild";
import { getWhitelist, addToWhitelist } from "@/lib/whitelist";

async function assertAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const ok = await hasAdminRole(session.user.id);
  return ok ? session : null;
}

export async function GET() {
  if (!(await assertAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const list = await getWhitelist();
  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const session = await assertAdmin();
  if (!session)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { discordId, label } = await req.json();
  if (!discordId || !/^\d{17,20}$/.test(String(discordId)))
    return NextResponse.json(
      { error: "Valid Discord ID required" },
      { status: 400 },
    );
  await addToWhitelist(String(discordId), session.user.id, label ?? null);
  return NextResponse.json({ ok: true });
}
