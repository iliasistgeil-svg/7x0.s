"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, X, Check, Megaphone, ScrollText, Info, MessagesSquare } from "lucide-react";
import Link from "next/link";
import type { Notification } from "@/lib/notifications";

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

const typeIcon: Record<string, React.ReactNode> = {
  changelog: <ScrollText className="h-3.5 w-3.5 text-blue-400" />,
  announcement: <Megaphone className="h-3.5 w-3.5 text-amber-400" />,
  system: <Info className="h-3.5 w-3.5 text-white/40" />,
  admin_chat: <MessagesSquare className="h-3.5 w-3.5 text-purple-400" />,
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  async function fetchNotifications() {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open || unreadCount === 0) return;
    fetch("/api/notifications", { method: "POST" });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [open]);

  function handleOpen() {
    setOpen((o) => !o);
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    await fetch(`/api/notifications/${id}`, { method: "DELETE" });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={handleOpen}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/5 hover:text-white/70"
        title="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[9px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed right-2 top-14 z-[200] w-72 max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a] shadow-2xl lg:left-[228px] lg:right-auto lg:top-4 lg:w-80 lg:max-w-none">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
            <span className="text-xs font-semibold text-white/50 uppercase tracking-widest">
              Notifications
            </span>
            <button
              onClick={() => setOpen(false)}
              className="text-white/20 hover:text-white/60 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center py-10">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/10 border-t-white/40" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <Bell className="h-6 w-6 text-white/10" />
                <p className="text-xs text-white/25">No notifications yet</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`group relative flex gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03] ${!n.read ? "bg-blue-500/[0.04]" : ""}`}
                >
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.03]">
                    {typeIcon[n.type] ?? typeIcon.system}
                  </div>
                  <div className="min-w-0 flex-1">
                    {n.href ? (
                      <Link
                        href={n.href}
                        onClick={() => setOpen(false)}
                        className="block text-xs font-medium leading-snug text-white/80 hover:text-white"
                      >
                        {n.title}
                      </Link>
                    ) : (
                      <p className="text-xs font-medium leading-snug text-white/80">
                        {n.title}
                      </p>
                    )}
                    <p className="mt-0.5 text-[11px] leading-snug text-white/35 line-clamp-2">
                      {n.body}
                    </p>
                    <p className="mt-1 text-[10px] text-white/20">
                      {relativeTime(n.createdAt)}
                    </p>
                  </div>
                  {!n.read && (
                    <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                  )}
                  <button
                    onClick={(e) => handleDelete(n.id, e)}
                    className="invisible absolute right-2 top-2 rounded p-0.5 text-white/20 transition-colors hover:text-red-400 group-hover:visible"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="border-t border-white/[0.06] px-4 py-2.5">
              <button
                onClick={async () => {
                  await fetch("/api/notifications", { method: "POST" });
                  setNotifications([]);
                  setUnreadCount(0);
                }}
                className="flex items-center gap-1.5 text-[11px] text-white/25 transition-colors hover:text-white/50"
              >
                <Check className="h-3 w-3" />
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
