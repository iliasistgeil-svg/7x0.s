import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/discord-guild";
import { getSetting, setSetting } from "@/lib/site-settings";

async function assertAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return (await hasAdminRole(session.user.id)) ? session : null;
}

export async function GET() {
  if (!(await assertAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const whitelistEnforcement = await getSetting("whitelist_enforcement");
  return NextResponse.json({
    whitelist_enforcement: whitelistEnforcement === "true",
  });
}

export async function POST(req: Request) {
  if (!(await assertAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  if ("whitelist_enforcement" in body) {
    await setSetting(
      "whitelist_enforcement",
      body.whitelist_enforcement ? "true" : "false",
    );
  }
  return NextResponse.json({ ok: true });
}
