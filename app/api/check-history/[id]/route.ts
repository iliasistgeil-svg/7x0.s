import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import {
  deleteCheckHistoryEntry,
  createShareableCheck,
  getCheckHistoryEntry,
} from "@/lib/check-history";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await deleteCheckHistoryEntry(id, session.user.id);
  return NextResponse.json({ ok: true });
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const entry = await getCheckHistoryEntry(id);
  if (!entry || entry.userId !== session.user.id)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const shareId = await createShareableCheck(id);
  return NextResponse.json({ shareId });
}
