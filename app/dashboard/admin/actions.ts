"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { hasAdminRole } from "@/lib/discord-guild";
import { upsertChangelog, deleteChangelog } from "@/lib/changelogs";
import { broadcastNotification } from "@/lib/notifications";

async function assertAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const ok = await hasAdminRole(session.user.id);
  if (!ok) redirect("/dashboard");
}

export async function createChangelogAction(formData: FormData) {
  await assertAdmin();
  const version = (formData.get("version") as string).trim();
  const title = (formData.get("title") as string).trim();
  const content = (formData.get("content") as string).trim();
  await upsertChangelog({
    id: crypto.randomUUID(),
    version,
    title,
    content,
    date: new Date().toISOString().split("T")[0],
  });
  await broadcastNotification({
    type: "changelog",
    title: `${version} — ${title}`,
    body: content.slice(0, 120) + (content.length > 120 ? "…" : ""),
    href: "/dashboard/changelogs",
  });
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/changelogs");
  revalidatePath("/dashboard");
}

export async function updateChangelogAction(formData: FormData) {
  await assertAdmin();
  await upsertChangelog({
    id: formData.get("id") as string,
    version: (formData.get("version") as string).trim(),
    title: (formData.get("title") as string).trim(),
    content: (formData.get("content") as string).trim(),
    date: formData.get("date") as string,
  });
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/changelogs");
  revalidatePath("/dashboard");
}

export async function deleteChangelogAction(formData: FormData) {
  await assertAdmin();
  await deleteChangelog(formData.get("id") as string);
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/changelogs");
  revalidatePath("/dashboard");
}
