import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/discord-guild";
import { removeFromWhitelist } from "@/lib/whitelist";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await hasAdminRole(session.user.id)))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  await removeFromWhitelist(id);
  return NextResponse.json({ ok: true });
}
