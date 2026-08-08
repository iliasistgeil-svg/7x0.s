import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h });

  if (!session) {
    return NextResponse.redirect(new URL("/login", process.env.BETTER_AUTH_URL ?? "http://localhost:3000"));
  }

  await db
    .updateTable("user")
    .set({ twoFactorEnabled: false } as any)
    .where("id", "=", session.user.id)
    .execute();

  await db.deleteFrom("twoFactor" as any).where("userId", "=", session.user.id).execute();

  const response = NextResponse.redirect(
    new URL("/dashboard", process.env.BETTER_AUTH_URL ?? "http://localhost:3000"),
  );
  response.cookies.delete("recovery_mode");
  return response;
}
