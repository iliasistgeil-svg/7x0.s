import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/discord-guild";
import { broadcastNotification } from "@/lib/notifications";

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const isAdmin = await hasAdminRole(session.user.id);
  if (!isAdmin)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { title, body, href } = await req.json();
  if (!title || !body)
    return NextResponse.json(
      { error: "title and body required" },
      { status: 400 },
    );

  await broadcastNotification({
    type: "announcement",
    title,
    body,
    href: href || null,
  });
  return NextResponse.json({ ok: true });
}
