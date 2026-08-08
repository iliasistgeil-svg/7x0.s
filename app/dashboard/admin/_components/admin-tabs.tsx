"use client";

import { useState } from "react";
import {
  ScrollText,
  Megaphone,
  Users,
  BarChart3,
  ShieldCheck,
  Building2,
  UserCog,
} from "lucide-react";
import ChangelogManager from "./changelog-manager";
import Announcements from "./announcements";
import UserManager from "./user-manager";
import Analytics from "./analytics";
import WhitelistManager from "./whitelist-manager";
import EnterpriseManager from "./enterprise-manager";
import AdminsManager from "./admins-manager";
import type { Changelog } from "@/lib/changelogs";
import type { AdminTab } from "@/lib/discord-guild";

const ALL_TABS = [
  { id: "changelogs" as AdminTab, label: "Changelogs", icon: ScrollText },
  { id: "announce" as AdminTab, label: "Announce", icon: Megaphone },
  { id: "users" as AdminTab, label: "Users", icon: Users },
  { id: "whitelist" as AdminTab, label: "Whitelist", icon: ShieldCheck },
  { id: "enterprise" as AdminTab, label: "Enterprise", icon: Building2 },
  { id: "analytics" as AdminTab, label: "Analytics", icon: BarChart3 },
];

const ADMINS_TAB = { id: "admins", label: "Admins", icon: UserCog };

type Props = {
  changelogs: Changelog[];
  allowedTabs: AdminTab[];
  isSuperAdmin: boolean;
};

export default function AdminTabs({ changelogs, allowedTabs, isSuperAdmin }: Props) {
  const visibleTabs = ALL_TABS.filter((t) => allowedTabs.includes(t.id));
  const allVisibleTabs = [
    ...visibleTabs,
    ...(isSuperAdmin ? [ADMINS_TAB] : []),
  ];

  const [active, setActive] = useState(allVisibleTabs[0]?.id ?? "");

  return (
    <div>
      {/* Tab bar */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex min-w-max gap-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-1">
          {allVisibleTabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                active === id
                  ? "bg-blue-500/15 text-blue-400"
                  : "text-white/40 hover:text-white/60"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {active === "changelogs" && <ChangelogManager changelogs={changelogs} />}
      {active === "announce" && <Announcements />}
      {active === "users" && <UserManager />}
      {active === "whitelist" && <WhitelistManager />}
      {active === "enterprise" && <EnterpriseManager />}
      {active === "analytics" && <Analytics />}
      {active === "admins" && <AdminsManager />}
    </div>
  );
}
