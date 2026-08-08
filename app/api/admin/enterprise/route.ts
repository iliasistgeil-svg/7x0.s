import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/discord-guild";
import { getEnterprises, createEnterprise } from "@/lib/enterprise";
import { db } from "@/lib/db";

async function assertAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return (await hasAdminRole(session.user.id)) ? session : null;
}

export async function GET() {
  if (!(await assertAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const list = await getEnterprises();
  return NextResponse.json(list);
}

export async function POST(req: Request) {
  if (!(await assertAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { name, ownerId } = await req.json();
  if (!name?.trim())
    return NextResponse.json({ error: "name required" }, { status: 400 });
  if (!ownerId?.trim())
    return NextResponse.json({ error: "ownerId required" }, { status: 400 });
  // accept internal user ID or Discord snowflake
  let resolvedId = String(ownerId).trim();
  let owner = await db
    .selectFrom("user")
    .select("id")
    .where("id", "=", resolvedId)
    .executeTakeFirst();
  if (!owner) {
    const account = await db
      .selectFrom("account")
      .select("userId")
      .where("providerId", "=", "discord")
      .where("accountId", "=", resolvedId)
      .executeTakeFirst();
    if (account) {
      resolvedId = account.userId;
      owner = { id: resolvedId };
    }
  }
  if (!owner)
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  const enterprise = await createEnterprise(String(name).trim(), resolvedId);
  return NextResponse.json(enterprise);
}
