import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const h = await headers();
  const cookieHeader = h.get("cookie") ?? "";

  const cookieNames = cookieHeader
    ? cookieHeader.split(";").map((c) => c.trim().split("=")[0])
    : [];

  const session = await auth.api.getSession({ headers: h });

  return NextResponse.json({
    sessionFound: !!session,
    userId: session?.user?.id ?? null,
    userName: session?.user?.name ?? null,
    cookieNames,
    hasSessionCookie: cookieNames.some(
      (n) =>
        n === "better-auth.session_token" ||
        n === "__Secure-better-auth.session_token",
    ),
  });
}
