import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminPermissions } from "@/lib/discord-guild";
import { getChangelogs } from "@/lib/changelogs";
import AdminTabs from "./_components/admin-tabs";
import { ShieldCheck } from "lucide-react";

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const permissions = await getAdminPermissions(session.user.id);
  if (!permissions) redirect("/dashboard");

  const changelogs = await getChangelogs();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10">
          <ShieldCheck className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Panel</h1>
          <p className="text-sm text-white/40">
            {permissions.isSuperAdmin ? "Full access" : `Limited access · ${permissions.tabs.length} tab${permissions.tabs.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      <AdminTabs
        changelogs={changelogs}
        allowedTabs={permissions.tabs}
        isSuperAdmin={permissions.isSuperAdmin}
      />
    </div>
  );
}
