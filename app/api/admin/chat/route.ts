import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasAdminRole, getAllAdminUserIds } from "@/lib/discord-guild";
import { createNotification } from "@/lib/notifications";

async function assertAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const ok = await hasAdminRole(session.user.id);
  return ok ? session : null;
}

export async function GET() {
  const session = await assertAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const messages = await db
    .selectFrom("admin_chat")
    .innerJoin("user", "user.id", "admin_chat.userId")
    .select([
      "admin_chat.id",
      "admin_chat.userId",
      "admin_chat.message",
      "admin_chat.createdAt",
      "user.name",
      "user.image",
    ])
    .orderBy("admin_chat.createdAt", "asc")
    .limit(100)
    .execute();

  return NextResponse.json(messages);
}

export async function POST(req: Request) {
  const session = await assertAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { message } = await req.json();
  if (!message?.trim()) return NextResponse.json({ error: "Empty" }, { status: 400 });

  const row = {
    id: crypto.randomUUID(),
    userId: session.user.id,
    message: message.trim().slice(0, 1000),
    createdAt: new Date().toISOString(),
  };

  await db.insertInto("admin_chat").values(row).execute();

  // Notify all other admins
  const adminIds = await getAllAdminUserIds();
  const senderName = session.user.name ?? "An admin";
  const preview = row.message.length > 60 ? row.message.slice(0, 60) + "…" : row.message;
  await Promise.all(
    adminIds
      .filter((id) => id !== session.user.id)
      .map((userId) =>
        createNotification({
          userId,
          type: "admin_chat",
          title: `${senderName} in Admin Chat`,
          body: preview,
          href: "/dashboard/admin-chat",
        }),
      ),
  );

  return NextResponse.json({ ok: true });
}
