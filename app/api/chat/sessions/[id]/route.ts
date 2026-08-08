import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getUserSessions, getMessages, deleteSession } from "@/lib/chat";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessions = await getUserSessions(session.user.id);
  if (!sessions.find((s) => s.id === id))
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(await getMessages(id));
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessions = await getUserSessions(session.user.id);
  if (!sessions.find((s) => s.id === id))
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  await deleteSession(session.user.id, id);
  return NextResponse.json({ ok: true });
}
