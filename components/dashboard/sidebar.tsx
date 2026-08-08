"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  ScrollText,
  ShieldCheck,
  Settings,
  LogOut,
  AlignJustify,
  X,
  Trophy,
  Building2,
  FileSearch,
  Zap,
  MessagesSquare,
  Binary,
  Wrench,
  Search,
  Mail,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import NotificationBell from "@/components/notification-bell";
import KeyboardShortcuts from "@/components/keyboard-shortcuts";
import SearchDialog from "@/components/search-dialog";
import { useLanguage } from "@/lib/language-context";
import { ui } from "@/lib/i18n";

type NavKey = keyof typeof ui.en.nav;

type NavItem = {
  href: string;
  navKey: NavKey;
  icon: React.ReactNode;
};

type SidebarProps = {
  user: { name: string | null; image: string | null };
  isAdmin: boolean;
  isEnterpriseOwner?: boolean;
  hasAdminChat?: boolean;
};

const baseNav: NavItem[] = [
  { href: "/dashboard",               navKey: "overview",     icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/dashboard/ai-chat",       navKey: "aiChat",       icon: <MessageSquare   className="h-4 w-4" /> },
  { href: "/dashboard/how-to",        navKey: "howTo",        icon: <BookOpen        className="h-4 w-4" /> },
  { href: "/dashboard/leaderboard",   navKey: "leaderboard",  icon: <Trophy          className="h-4 w-4" /> },
  { href: "/dashboard/file-analysis", navKey: "fileAnalysis", icon: <FileSearch      className="h-4 w-4" /> },
  { href: "/dashboard/quiz",          navKey: "quiz",         icon: <Zap             className="h-4 w-4" /> },
  { href: "/dashboard/strings",       navKey: "strings",      icon: <Binary          className="h-4 w-4" /> },
  { href: "/dashboard/tools",         navKey: "tools",        icon: <Wrench          className="h-4 w-4" /> },
];

const bottomNav: NavItem[] = [
  { href: "/dashboard/changelogs", navKey: "changelogs", icon: <ScrollText className="h-4 w-4" /> },
  { href: "/dashboard/contact",    navKey: "contact",    icon: <Mail       className="h-4 w-4" /> },
];

const adminNav:      NavItem = { href: "/dashboard/admin",      navKey: "admin",      icon: <ShieldCheck    className="h-4 w-4" /> };
const adminChatNav:  NavItem = { href: "/dashboard/admin-chat", navKey: "adminChat",  icon: <MessagesSquare className="h-4 w-4" /> };
const enterpriseNav: NavItem = { href: "/dashboard/enterprise", navKey: "enterprise", icon: <Building2      className="h-4 w-4" /> };
const settingsNav:   NavItem = { href: "/dashboard/settings",   navKey: "settings",   icon: <Settings       className="h-4 w-4" /> };

const allNav = [...baseNav, ...bottomNav, adminNav, adminChatNav, enterpriseNav, settingsNav];

export default function Sidebar({ user, isAdmin, isEnterpriseOwner, hasAdminChat }: SidebarProps) {
  const pathname = usePathname();
  const router   = useRouter();
  const { lang, setLang } = useLanguage();
  const t = ui[lang];

  const [open, setOpen]             = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  function getPageTitle(p: string): string {
    const item = allNav.find((i) => i.href === p);
    return item ? t.nav[item.navKey] : "Dashboard";
  }

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
  }

  function NavLink({ item }: { item: NavItem }) {
    const isActive = pathname === item.href;
    const label = t.nav[item.navKey];
    return (
      <Link
        href={item.href}
        onClick={() => setOpen(false)}
        className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200 ${
          isActive
            ? "text-white font-medium"
            : "text-white/40 font-normal hover:bg-white/[0.04] hover:text-white/80"
        }`}
        style={isActive ? {
          background: "linear-gradient(90deg, rgba(59,130,246,0.12) 0%, rgba(147,197,253,0.06) 100%)",
          boxShadow: "inset 0 0 0 1px rgba(147,197,253,0.15), 0 0 12px rgba(59,130,246,0.08)",
        } : undefined}
      >
        {/* Animated left accent — gradient matching logo */}
        <span
          className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-full transition-all duration-300 ${
            isActive
              ? "h-5 opacity-100 bg-[linear-gradient(180deg,#93c5fd,#3b82f6)]"
              : "h-0 opacity-0 bg-white"
          }`}
        />
        {/* Icon */}
        <span
          className={`shrink-0 transition-all duration-200 ${
            isActive
              ? "text-blue-300"
              : "text-white/35 group-hover:text-white/70 group-hover:translate-x-[1px]"
          }`}
        >
          {item.icon}
        </span>
        <span className="truncate">{label}</span>
      </Link>
    );
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col">

      {/* ── Logo ──────────────────────────────────────────────────── */}
      <div className="shrink-0 px-4 pt-5 pb-3">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex items-center"
          >
            <span className="text-xl font-black italic bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_50%,#3b82f6_100%)] bg-clip-text text-transparent pr-0.5 leading-none">
              7x0
            </span>
          </Link>
          <NotificationBell />
        </div>
      </div>

      {/* ── Search ────────────────────────────────────────────────── */}
      <div className="shrink-0 px-3 pb-2">
        <button
          onClick={() => setSearchOpen(true)}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-white/25 transition-all duration-200 hover:bg-white/[0.04] hover:text-white/60"
        >
          <Search className="h-4 w-4 shrink-0" />
          <span className="flex-1 text-left text-sm">{t.nav.search}</span>
          <kbd className="rounded border border-white/[0.06] bg-white/[0.02] px-1.5 py-0.5 text-[10px] text-white/20 font-mono">
            ⌃K
          </kbd>
        </button>
      </div>

      {/* ── Main nav ──────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-0.5 scrollbar-none">
        {baseNav.map((item) => (
          <NavLink key={item.href} item={item} />
        ))}

        <div className="my-2 border-t border-white/[0.05]" />

        {bottomNav.map((item) => (
          <NavLink key={item.href} item={item} />
        ))}
        {isAdmin           && <NavLink item={adminNav} />}
        {hasAdminChat      && <NavLink item={adminChatNav} />}
        {isEnterpriseOwner && <NavLink item={enterpriseNav} />}
      </nav>

      {/* ── Bottom ────────────────────────────────────────────────── */}
      <div className="shrink-0 px-3 pb-4 space-y-0.5">
        <div className="mb-2 border-t border-white/[0.05]" />

        <NavLink item={settingsNav} />

        <button
          onClick={handleLogout}
          className="group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/40 transition-all duration-200 hover:bg-white/[0.04] hover:text-white/80"
        >
          <span className="shrink-0 text-white/35 transition-all duration-200 group-hover:text-white/70 group-hover:translate-x-[1px]">
            <LogOut className="h-4 w-4" />
          </span>
          {t.nav.signOut}
        </button>

        {/* ── Language toggle ───────────────────────────────────── */}
        <div className="flex items-center gap-1 px-3 pt-1">
          <button
            onClick={() => setLang("en")}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-all ${
              lang === "en"
                ? "bg-white/10 text-white"
                : "text-white/25 hover:text-white/50"
            }`}
          >
            EN
          </button>
          <span className="text-white/15 text-xs">|</span>
          <button
            onClick={() => setLang("de")}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-all ${
              lang === "de"
                ? "bg-white/10 text-white"
                : "text-white/25 hover:text-white/50"
            }`}
          >
            DE
          </button>
        </div>

        {/* User row */}
        <div className="mt-1 flex items-center gap-2.5 px-3 py-2">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name ?? "Avatar"}
              className="h-6 w-6 rounded-full shrink-0 ring-1 ring-white/10"
            />
          ) : (
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-white/50">
              {user.name?.[0]?.toUpperCase() ?? "?"}
            </div>
          )}
          <span className="truncate text-[13px] text-white/40">{user.name}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <KeyboardShortcuts onSearchOpen={() => setSearchOpen(true)} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* ── Mobile top bar ──────────────────────────────────────────── */}
      <div className="fixed inset-x-0 top-0 z-50 flex h-12 items-center justify-between bg-black px-4 lg:hidden border-b border-white/[0.05]">
        <Link href="/" className="flex items-center">
          <span className="text-lg font-black italic bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_50%,#3b82f6_100%)] bg-clip-text text-transparent pr-0.5">
            7x0
          </span>
        </Link>
        <span className="absolute left-1/2 -translate-x-1/2 text-sm font-semibold text-white/60">
          {getPageTitle(pathname)}
        </span>
        <div className="flex items-center gap-1">
          <NotificationBell />
          <button
            onClick={() => setOpen((o) => !o)}
            className="cursor-pointer p-1.5 text-white/40 hover:text-white transition-colors"
          >
            {open ? <X className="h-4 w-4" /> : <AlignJustify className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* ── Mobile backdrop ─────────────────────────────────────────── */}
      <div
        className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setOpen(false)}
      />

      {/* ── Sidebar ─────────────────────────────────────────────────── */}
      <aside
        className={`fixed left-0 top-0 z-40 h-screen w-[220px] bg-black border-r border-white/[0.06] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mobile spacer so content clears the top bar */}
        <div className="h-12 shrink-0 lg:hidden" />
        <div className="h-full lg:h-screen">
          <SidebarContent />
        </div>
      </aside>
    </>
  );
}
