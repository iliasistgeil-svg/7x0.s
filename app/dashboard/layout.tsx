import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasAdminRole, getAdminPermissions } from "@/lib/discord-guild";
import { isUserBanned } from "@/lib/access";
import { getOwnedEnterprise } from "@/lib/enterprise";
import DashboardClientLayout from "@/components/dashboard/client-layout";

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login");
  }

  const isAdmin = await hasAdminRole(session.user.id);

  // Banned users (non-admins) cannot access the dashboard
  if (!isAdmin) {
    const { banned, reason } = await isUserBanned(session.user.id);
    if (banned) {
      const encoded = reason ? `?reason=${encodeURIComponent(reason)}` : "";
      redirect(`/banned${encoded}`);
    }
  }

  const adminPerms = isAdmin ? await getAdminPermissions(session.user.id) : null;
  const hasAdminChat = adminPerms?.isSuperAdmin || (adminPerms?.tabs.includes("chat") ?? false);

  const ownedEnterprise = await getOwnedEnterprise(session.user.id);
  const isEnterpriseOwner = !!ownedEnterprise;

  const twoFactorEnabled = !!(session.user as any).twoFactorEnabled;

  return (
    <DashboardClientLayout
      user={{
        name: session.user.name ?? null,
        image: session.user.image ?? null,
      }}
      isAdmin={isAdmin}
      isEnterpriseOwner={isEnterpriseOwner}
      hasAdminChat={hasAdminChat}
      twoFactorEnabled={twoFactorEnabled}
    >
      {children}
    </DashboardClientLayout>
  );
}
