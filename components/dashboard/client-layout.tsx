"use client";

import { LanguageProvider } from "@/lib/language-context";
import Sidebar from "./sidebar";
import TwoFactorPrompt from "@/components/two-factor-prompt";

type Props = {
  children: React.ReactNode;
  user: { name: string | null; image: string | null };
  isAdmin: boolean;
  isEnterpriseOwner: boolean;
  hasAdminChat: boolean;
  twoFactorEnabled: boolean;
};

export default function DashboardClientLayout({
  children,
  user,
  isAdmin,
  isEnterpriseOwner,
  hasAdminChat,
  twoFactorEnabled,
}: Props) {
  return (
    <LanguageProvider>
      <div className="min-h-screen bg-black text-white">
        <Sidebar
          user={user}
          isAdmin={isAdmin}
          isEnterpriseOwner={isEnterpriseOwner}
          hasAdminChat={hasAdminChat}
        />
        <main className="lg:ml-[220px] min-h-screen pt-14 lg:pt-0">
          {!twoFactorEnabled && <TwoFactorPrompt />}
          {children}
        </main>
      </div>
    </LanguageProvider>
  );
}
