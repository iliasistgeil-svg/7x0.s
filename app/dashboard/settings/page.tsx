import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import ProfileSection from "./_components/profile-section";
import SecuritySection from "./_components/security-section";
import SessionsSection from "./_components/sessions-section";
import AccountSection from "./_components/account-section";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login");
  }

  const discordId = session.user.email.replace("@discord.invalid", "");
  const twoFactorEnabled = !!(session.user as { twoFactorEnabled?: boolean })
    .twoFactorEnabled;

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6 pb-16">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-white/40">
          Manage your account settings and security preferences.
        </p>
      </div>

      <ProfileSection
        name={session.user.name ?? ""}
        image={session.user.image ?? null}
        discordId={discordId}
      />
      <SecuritySection twoFactorEnabled={twoFactorEnabled} />
      <SessionsSection currentToken={session.session.token} />
      <AccountSection />
    </div>
  );
}
