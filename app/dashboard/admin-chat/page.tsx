import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasAdminRole, getAdminPermissions } from "@/lib/discord-guild";
import { MessagesSquare } from "lucide-react";
import AdminChat from "@/app/dashboard/admin/_components/admin-chat";

export default async function AdminChatPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const isAdmin = await hasAdminRole(session.user.id);
  if (!isAdmin) redirect("/dashboard");

  const perms = await getAdminPermissions(session.user.id);
  const hasChat = perms?.isSuperAdmin || (perms?.tabs.includes("chat") ?? false);
  if (!hasChat) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10">
          <MessagesSquare className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Chat</h1>
          <p className="text-sm text-white/40">Private channel for admins only</p>
        </div>
      </div>

      <AdminChat currentUserId={session.user.id} />
    </div>
  );
}
