import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");
  const discordId = searchParams.get("discord");

  if (!process.env.ADMIN_RECOVERY_SECRET) {
    return NextResponse.json(
      { error: "ADMIN_RECOVERY_SECRET env var not set on server" },
      { status: 503 },
    );
  }
  if (secret !== process.env.ADMIN_RECOVERY_SECRET) {
    return NextResponse.json({ error: "Wrong secret" }, { status: 401 });
  }
  if (!discordId) {
    return NextResponse.json({ error: "discord param required" }, { status: 400 });
  }

  const account = await db
    .selectFrom("account")
    .select("userId")
    .where("providerId", "=", "discord")
    .where("accountId", "=", discordId)
    .executeTakeFirst();

  if (!account) {
    return NextResponse.json({ error: `No account found for Discord ID ${discordId}` }, { status: 404 });
  }

  const userId = account.userId;

  // Disable twoFactorEnabled on the user record
  await db
    .updateTable("user")
    .set({ twoFactorEnabled: 0 } as any)
    .where("id", "=", userId)
    .execute();

  // Try to clear the twoFactor secret — the table name varies
  const results: Record<string, string> = { userId, step1: "twoFactorEnabled set to false" };
  for (const table of ["twoFactor", "two_factor"]) {
    try {
      await (db.deleteFrom(table as any) as any).where("userId", "=", userId).execute();
      results.step2 = `deleted from ${table}`;
      break;
    } catch {
      results[`skip_${table}`] = "table not found or empty";
    }
  }

  return NextResponse.json({ ok: true, ...results });
}
