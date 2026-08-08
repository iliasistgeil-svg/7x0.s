"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Plus,
  Trash2,
  Loader2,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  Search,
} from "lucide-react";

type Entry = {
  id: string;
  discordId: string;
  label: string | null;
  addedAt: string;
};

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export default function WhitelistManager() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [enforced, setEnforced] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [discordId, setDiscordId] = useState("");
  const [label, setLabel] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pendingRemove, setPendingRemove] = useState<Set<string>>(new Set());

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/whitelist").then((r) => r.json()),
      fetch("/api/admin/settings").then((r) => r.json()),
    ])
      .then(([list, settings]) => {
        setEntries(Array.isArray(list) ? list : []);
        setEnforced(!!settings.whitelist_enforcement);
      })
      .finally(() => {
        setLoading(false);
        setSettingsLoading(false);
      });
  }, []);

  async function toggleEnforcement() {
    setToggling(true);
    try {
      await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whitelist_enforcement: !enforced }),
      });
      setEnforced((e) => !e);
    } finally {
      setToggling(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{17,20}$/.test(discordId.trim())) {
      setError("Enter a valid Discord ID (17–20 digits).");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/admin/whitelist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discordId: discordId.trim(),
          label: label.trim() || null,
        }),
      });
      if (!res.ok) {
        const json = await res.json();
        setError(json.error ?? "Failed to add.");
        return;
      }
      const freshList = await fetch("/api/admin/whitelist").then((r) =>
        r.json(),
      );
      setEntries(Array.isArray(freshList) ? freshList : []);
      setDiscordId("");
      setLabel("");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(id: string) {
    setPendingRemove((p) => new Set(p).add(id));
    try {
      await fetch(`/api/admin/whitelist/${id}`, { method: "DELETE" });
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } finally {
      setPendingRemove((p) => {
        const next = new Set(p);
        next.delete(id);
        return next;
      });
    }
  }

  const filtered = entries.filter(
    (e) =>
      e.discordId.includes(query) ||
      e.label?.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      {/* Enforcement toggle */}
      <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4">
        <div className="flex items-start gap-3">
          {enforced ? (
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          )}
          <div>
            <p className="text-sm font-semibold text-white">
              {enforced ? "Whitelist Enforced" : "Whitelist Disabled"}
            </p>
            <p className="mt-0.5 text-xs text-white/40">
              {enforced
                ? "Only whitelisted users and enterprise members can access the dashboard."
                : "All guild members can access. Enable to restrict to the whitelist only."}
            </p>
          </div>
        </div>
        <button
          onClick={toggleEnforcement}
          disabled={toggling || settingsLoading}
          className="ml-4 shrink-0 transition-colors disabled:opacity-40"
          title={enforced ? "Disable whitelist" : "Enable whitelist"}
        >
          {toggling ? (
            <Loader2 className="h-5 w-5 animate-spin text-white/30" />
          ) : enforced ? (
            <ToggleRight className="h-6 w-6 text-emerald-400" />
          ) : (
            <ToggleLeft className="h-6 w-6 text-white/30" />
          )}
        </button>
      </div>

      {/* Add form */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
        <p className="mb-4 text-sm font-semibold text-white">
          Add to Whitelist
        </p>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex gap-2">
            <input
              value={discordId}
              onChange={(e) => setDiscordId(e.target.value.replace(/\D/g, ""))}
              placeholder="Discord ID (17–20 digits)"
              maxLength={20}
              inputMode="numeric"
              className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-white/20"
            />
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Label (optional)"
              className="w-36 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-white/20"
            />
            <button
              type="submit"
              disabled={adding || discordId.length < 17}
              className="flex items-center gap-1.5 rounded-lg bg-blue-500/15 px-4 py-2 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {adding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              Add
            </button>
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </form>
      </div>

      {/* List */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-white">
            Members <span className="ml-1 text-white/30">{entries.length}</span>
          </p>
          {entries.length > 0 && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/20" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                className="w-40 rounded-lg border border-white/10 bg-white/[0.03] py-1.5 pl-8 pr-3 text-xs text-white placeholder-white/20 outline-none focus:border-white/20"
              />
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin text-white/20" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/25">
            {entries.length === 0 ? "No entries yet." : "No results."}
          </p>
        ) : (
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10">
            {filtered.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm text-white/80">
                    {entry.discordId}
                  </p>
                  {entry.label && (
                    <p className="truncate text-xs text-white/40">
                      {entry.label}
                    </p>
                  )}
                </div>
                <p className="shrink-0 text-xs text-white/25">
                  {relativeTime(entry.addedAt)}
                </p>
                <button
                  onClick={() => handleRemove(entry.id)}
                  disabled={pendingRemove.has(entry.id)}
                  className="shrink-0 rounded p-1 text-white/20 transition-colors hover:text-red-400 disabled:opacity-40"
                >
                  {pendingRemove.has(entry.id) ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
