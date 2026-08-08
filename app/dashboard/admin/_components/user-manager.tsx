"use client";

import { useEffect, useState } from "react";
import { Users, ShieldOff, ShieldCheck, Loader2, Search } from "lucide-react";
import Image from "next/image";

type User = {
  id: string;
  name: string | null;
  image: string | null;
  createdAt: string;
  banReason: string | null;
  bannedAt: string | null;
};

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export default function UserManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [banReason, setBanReason] = useState<Record<string, string>>({});
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  async function toggleBan(user: User) {
    if (pendingIds.has(user.id)) return;
    const reason = banReason[user.id] ?? "";
    const isBanned = !!user.bannedAt;
    setPendingIds((prev) => new Set(prev).add(user.id));
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: isBanned ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: isBanned ? undefined : JSON.stringify({ reason }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === user.id
              ? {
                  ...u,
                  bannedAt: isBanned ? null : new Date().toISOString(),
                  banReason: isBanned ? null : reason,
                }
              : u,
          ),
        );
      }
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(user.id);
        return next;
      });
    }
  }

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(query.toLowerCase()) ||
      u.id.includes(query),
  );

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
      <div className="mb-4 flex items-center gap-2">
        <Users className="h-4 w-4 text-blue-400" />
        <h2 className="font-semibold">User Management</h2>
        <span className="ml-auto text-xs text-white/30">
          {users.length} members
        </span>
      </div>
      <div className="mb-4 relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/20" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or ID…"
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-9 pr-3 text-sm text-white placeholder-white/20 outline-none focus:border-white/20"
        />
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-5 w-5 animate-spin text-white/20" />
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10">
          {filtered.map((user) => (
            <div
              key={user.id}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${user.bannedAt ? "border-red-500/20 bg-red-500/[0.04]" : "border-white/[0.06] bg-white/[0.02]"}`}
            >
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? ""}
                  width={32}
                  height={32}
                  className="h-8 w-8 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-400">
                  {user.name?.[0]?.toUpperCase() ?? "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {user.name ?? "Unknown"}
                </p>
                <p className="font-mono text-[10px] text-white/20 truncate select-all">
                  {user.id}
                </p>
                <p className="text-[11px] text-white/30">
                  Joined {relativeTime(user.createdAt)}
                  {user.bannedAt && (
                    <span className="ml-2 text-red-400">
                      Banned{user.banReason ? `: ${user.banReason}` : ""}
                    </span>
                  )}
                </p>
              </div>
              {!user.bannedAt && (
                <input
                  value={banReason[user.id] ?? ""}
                  onChange={(e) =>
                    setBanReason((p) => ({ ...p, [user.id]: e.target.value }))
                  }
                  placeholder="Reason (optional)"
                  className="w-32 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-xs text-white placeholder-white/20 outline-none focus:border-white/20"
                />
              )}
              <button
                onClick={() => toggleBan(user)}
                disabled={pendingIds.has(user.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  user.bannedAt
                    ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                    : "border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                }`}
              >
                {user.bannedAt ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <ShieldOff className="h-3.5 w-3.5" />
                )}
                {user.bannedAt ? "Unban" : "Ban"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
