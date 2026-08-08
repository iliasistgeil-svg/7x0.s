import { db } from "./db";

export type Notification = {
  id: string;
  userId: string;
  type: "changelog" | "announcement" | "system" | "admin_chat";
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
};

export async function getNotifications(
  userId: string,
): Promise<Notification[]> {
  const rows = await db
    .selectFrom("notification")
    .selectAll()
    .where("userId", "=", userId)
    .orderBy("createdAt", "desc")
    .limit(50)
    .execute();
  return rows.map((r: any) => ({ ...r, read: r.read === 1 }));
}

export async function getUnreadCount(userId: string): Promise<number> {
  const row = await db
    .selectFrom("notification")
    .select((eb) => eb.fn.countAll<number>().as("count"))
    .where("userId", "=", userId)
    .where("read", "=", 0)
    .executeTakeFirst();
  return Number(row?.count ?? 0);
}

export async function markAllRead(userId: string): Promise<void> {
  await db
    .updateTable("notification")
    .set({ read: 1 })
    .where("userId", "=", userId)
    .where("read", "=", 0)
    .execute();
}

export async function markRead(id: string, userId: string): Promise<void> {
  await db
    .updateTable("notification")
    .set({ read: 1 })
    .where("id", "=", id)
    .where("userId", "=", userId)
    .execute();
}

export async function createNotification(
  n: Omit<Notification, "id" | "read" | "createdAt">,
): Promise<void> {
  await db
    .insertInto("notification")
    .values({
      id: crypto.randomUUID(),
      ...n,
      read: 0,
      createdAt: new Date().toISOString(),
    })
    .execute();
}

export async function broadcastNotification(
  n: Omit<Notification, "id" | "userId" | "read" | "createdAt">,
): Promise<void> {
  const users = await db.selectFrom("user").select("id").execute();
  if (users.length === 0) return;
  await db
    .insertInto("notification")
    .values(
      users.map((u: any) => ({
        id: crypto.randomUUID(),
        userId: u.id,
        ...n,
        read: 0,
        createdAt: new Date().toISOString(),
      })),
    )
    .execute();
}

export async function deleteNotification(
  id: string,
  userId: string,
): Promise<void> {
  await db
    .deleteFrom("notification")
    .where("id", "=", id)
    .where("userId", "=", userId)
    .execute();
}
