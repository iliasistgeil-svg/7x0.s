import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import {
  getCheckHistory,
  addCheckHistory,
  clearCheckHistory,
} from "@/lib/check-history";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const entries = await getCheckHistory(session.user.id);
  return NextResponse.json(entries);
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const entry = await addCheckHistory({
    userId: session.user.id,
    targetId: String(body.targetId ?? ""),
    displayName: body.displayName ? String(body.displayName) : null,
    avatarUrl: body.avatarUrl ? String(body.avatarUrl) : null,
    verdict: body.verdict === "flagged" ? "flagged" : "clean",
    exposeCount: Number(body.exposeCount ?? 0),
    customerCount: Number(body.customerCount ?? 0),
    data: String(body.data ?? "{}"),
  });
  return NextResponse.json(entry);
}

export async function DELETE() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await clearCheckHistory(session.user.id);
  return NextResponse.json({ ok: true });
}
