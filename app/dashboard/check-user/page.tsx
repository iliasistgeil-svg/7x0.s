"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Search,
  AlertTriangle,
  ShieldCheck,
  ExternalLink,
  Loader2,
  ShoppingBag,
  Copy,
  Check,
  AlertCircle,
  X,
  Clock,
  Trash2,
  UserX,
  Share2,
  Download,
  EyeOff,
} from "lucide-react";
import type { DiscordUser } from "@/app/api/check-user/route";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Expose {
  timestamp: string;
  server: string;
  serverMessageLink: string | null;
  exposeChannelMessageLink: string | null;
  exposeWebsite: string | null;
}

interface CheckResult {
  discordId: string;
  exposes: Expose[];
  customers: string[];
  discordUser: DiscordUser | null;
  apiError?: boolean;
  status?: number;
  message?: string;
  exposesNote?: string | null;
}

interface HistoryEntry {
  id: string;
  targetId: string;
  displayName: string | null;
  avatarUrl: string | null;
  verdict: "clean" | "flagged";
  exposeCount: number;
  customerCount: number;
  createdAt: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const FLAG_MAP: [number, string][] = [
  [1 << 0, "Discord Staff"],
  [1 << 1, "Partner"],
  [1 << 3, "Bug Hunter"],
  [1 << 6, "HypeSquad Bravery"],
  [1 << 7, "HypeSquad Brilliance"],
  [1 << 8, "HypeSquad Balance"],
  [1 << 9, "Early Supporter"],
  [1 << 14, "Bug Hunter Lv.2"],
  [1 << 18, "Early Dev"],
  [1 << 22, "Active Dev"],
];

function getFlags(flags: number): string[] {
  return FLAG_MAP.filter(([bit]) => (flags & bit) !== 0).map(
    ([, name]) => name,
  );
}

function buildAvatarUrl(user: DiscordUser | null, discordId: string): string {
  if (user?.avatar) {
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
  }
  try {
    const index = Number(BigInt(discordId) % 6n);
    return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
  } catch {
    return "https://cdn.discordapp.com/embed/avatars/0.png";
  }
}

function snowflakeDate(id: string): string {
  try {
    const ms = Number(BigInt(id) >> 22n) + 1420070400000;
    return new Date(ms).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "Unknown";
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

// ─── Small components ─────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      title="Copy"
      className="rounded-md p-1 text-white/20 transition-colors hover:text-white/60"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-400" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4 pt-2">
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 shrink-0 animate-pulse rounded-full bg-white/5" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-40 animate-pulse rounded-lg bg-white/5" />
            <div className="h-4 w-28 animate-pulse rounded-lg bg-white/5" />
            <div className="h-3 w-52 animate-pulse rounded-lg bg-white/5" />
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <div className="h-7 w-28 animate-pulse rounded-full bg-white/5" />
        <div className="h-7 w-20 animate-pulse rounded-full bg-white/5" />
      </div>
      {[1, 2].map((i) => (
        <div
          key={i}
          className="rounded-2xl border border-white/[0.05] bg-white/[0.02] p-5"
        >
          <div className="mb-3 flex gap-3">
            <div className="h-5 w-5 shrink-0 animate-pulse rounded-md bg-white/5" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 animate-pulse rounded-lg bg-white/5" />
              <div className="h-3 w-16 animate-pulse rounded-lg bg-white/5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CheckUserPage() {
  const [discordId, setDiscordId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [exported, setExported] = useState(false);

  async function loadHistory() {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/check-history");
      if (res.ok) setHistory(await res.json());
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const performSearch = useCallback(async (id: string) => {
    const trimmed = id.trim();
    if (!trimmed) return;

    setLoading(true);
    setResult(null);
    setError(null);
    setCurrentEntryId(null);
    setShareUrl(null);

    try {
      const res = await fetch(
        `/api/check-user?discordId=${encodeURIComponent(trimmed)}`,
      );
      const data: CheckResult = await res.json();

      if (!res.ok || data.apiError) {
        setError(data.message ?? `Error ${res.status}`);
      } else {
        setResult(data);
        const verdict =
          data.exposes.length > 0 || data.customers.length > 0
            ? "flagged"
            : "clean";
        const avatarUrl = data.discordUser
          ? buildAvatarUrl(data.discordUser, trimmed)
          : null;
        const saveRes = await fetch("/api/check-history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetId: trimmed,
            displayName:
              data.discordUser?.global_name ??
              data.discordUser?.username ??
              null,
            avatarUrl,
            verdict,
            exposeCount: data.exposes.length,
            customerCount: data.customers.length,
            data: JSON.stringify({
              exposes: data.exposes,
              customers: data.customers,
            }),
          }),
        });
        if (saveRes.ok) {
          const saved = await saveRes.json();
          setCurrentEntryId(saved.id);
          await loadHistory();
        }
      }
    } catch {
      setError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  async function removeEntry(id: string) {
    await fetch(`/api/check-history/${id}`, { method: "DELETE" });
    setHistory((prev) => prev.filter((e) => e.id !== id));
  }

  async function clearHistory() {
    await fetch("/api/check-history", { method: "DELETE" });
    setHistory([]);
  }

  async function handleShare() {
    if (!currentEntryId) return;
    setShareLoading(true);
    try {
      const res = await fetch(`/api/check-history/${currentEntryId}`, {
        method: "POST",
      });
      if (res.ok) {
        const { shareId } = await res.json();
        const url = `${window.location.origin}/dashboard/share/${shareId}`;
        setShareUrl(url);
        navigator.clipboard.writeText(url);
      }
    } finally {
      setShareLoading(false);
    }
  }

  function handleExport() {
    if (!result) return;
    const flagged = result.exposes.length > 0 || result.customers.length > 0;
    const lines = [
      `7x0 Check Report`,
      `Generated: ${new Date().toLocaleString()}`,
      ``,
      `Discord ID: ${result.discordId}`,
      `Username: ${result.discordUser?.username ?? "Unknown"}`,
      `Display Name: ${result.discordUser?.global_name ?? "N/A"}`,
      `Joined Discord: ${snowflakeDate(result.discordId)}`,
      ``,
      `Verdict: ${flagged ? "FLAGGED" : "CLEAN"}`,
      `Exposes: ${result.exposes.length}`,
      `Cheat Purchases: ${result.customers.length}`,
    ];
    if (result.customers.length > 0) {
      lines.push(
        ``,
        `Cheat Purchases:`,
        ...result.customers.map((c) => `  - ${c}`),
      );
    }
    if (result.exposes.length > 0) {
      lines.push(``, `Exposes:`);
      result.exposes.forEach((e, i) => {
        lines.push(`  ${i + 1}. ${e.server} (${formatDate(e.timestamp)})`);
        if (e.exposeWebsite) lines.push(`     Expose: ${e.exposeWebsite}`);
      });
    }
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `check-${result.discordId}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    performSearch(discordId);
  }

  function recheckEntry(targetId: string) {
    setDiscordId(targetId);
    performSearch(targetId);
  }

  const clean =
    result && result.exposes.length === 0 && result.customers.length === 0;
  const flagged =
    result && (result.exposes.length > 0 || result.customers.length > 0);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden lg:h-screen">
      {/* ── History sidebar ───────────────────────────────────────────── */}
      <aside className="hidden w-44 shrink-0 flex-col border-r border-white/[0.06] md:flex lg:w-52">
        <div className="flex items-center justify-between border-b border-white/[0.05] px-4 py-3">
          <div className="flex items-center gap-2 text-white/30">
            <Clock className="h-3.5 w-3.5" />
            <span className="text-[11px] font-semibold uppercase tracking-widest">
              Recent
            </span>
          </div>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-[10px] text-white/20 transition-colors hover:text-white/50"
            >
              Clear all
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto py-2 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10">
          {historyLoading ? (
            <div className="flex items-center justify-center py-10">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/10 border-t-white/30" />
            </div>
          ) : history.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <Clock className="h-5 w-5 text-white/10" />
              <p className="text-xs text-white/20">No recent checks</p>
            </div>
          ) : (
            history.map((entry) => (
              <div
                key={entry.id}
                className={`group flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 mx-1.5 transition-colors hover:bg-white/[0.04] ${result?.discordId === entry.targetId ? "bg-sky-500/10" : ""}`}
                onClick={() => recheckEntry(entry.targetId)}
              >
                {entry.avatarUrl ? (
                  <Image
                    src={entry.avatarUrl}
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/5">
                    <UserX className="h-3.5 w-3.5 text-white/20" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-xs leading-snug ${result?.discordId === entry.targetId ? "text-sky-400" : "text-white/55"}`}
                  >
                    {entry.displayName ?? entry.targetId}
                  </p>
                  <p className="text-[10px] text-white/25">
                    {entry.exposeCount > 0
                      ? `${entry.exposeCount} expose${entry.exposeCount !== 1 ? "s" : ""}`
                      : "Clean"}
                    {" · "}
                    {relativeTime(entry.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeEntry(entry.id);
                  }}
                  className="invisible shrink-0 rounded p-0.5 text-white/20 transition-colors hover:text-red-400 group-hover:visible"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* ── Main content ──────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-6 py-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/20 bg-sky-500/10">
              <Search className="h-5 w-5 text-sky-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Check User</h1>
              <p className="text-sm text-white/35">EXPOSE database lookup</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mb-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/20" />
                <input
                  type="text"
                  value={discordId}
                  onChange={(e) =>
                    setDiscordId(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="Discord ID (17–20 digits)"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-sm text-white placeholder-white/20 outline-none transition-all focus:border-sky-500/40 focus:bg-white/[0.05] focus:ring-1 focus:ring-sky-500/20"
                  disabled={loading}
                  maxLength={20}
                  inputMode="numeric"
                />
              </div>
              <button
                type="submit"
                disabled={loading || discordId.length < 17}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-sky-500/20 px-5 py-3 text-sm font-medium text-sky-300 transition-all hover:bg-sky-500/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                {loading ? "Checking…" : "Check"}
              </button>
            </div>
          </form>

          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-4">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <p className="flex-1 text-sm text-red-400">{error}</p>
              <button
                onClick={() => setError(null)}
                className="shrink-0 text-red-400/40 transition-colors hover:text-red-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {loading && <Skeleton />}

          {result && !loading && (
            <div className="space-y-4">
              {result.exposesNote && (
                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-white/30" />
                  <p className="text-sm text-white/40">{result.exposesNote}</p>
                </div>
              )}

              {/* Action bar */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleShare}
                  disabled={shareLoading || !currentEntryId}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/50 transition-all hover:bg-white/[0.06] hover:text-white/70 disabled:opacity-40"
                >
                  {shareLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                  {shareUrl ? "Link copied!" : "Share"}
                </button>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/50 transition-all hover:bg-white/[0.06] hover:text-white/70"
                >
                  {exported ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {exported ? "Downloaded!" : "Export .txt"}
                </button>
              </div>

              {/* Discord user card */}
              <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                {result.discordUser?.banner && (
                  <div
                    className="h-16 w-full"
                    style={{
                      backgroundColor: result.discordUser.accent_color
                        ? `#${result.discordUser.accent_color.toString(16).padStart(6, "0")}`
                        : undefined,
                      backgroundImage: result.discordUser.banner
                        ? `url(https://cdn.discordapp.com/banners/${result.discordUser.id}/${result.discordUser.banner}.${result.discordUser.banner.startsWith("a_") ? "gif" : "png"}?size=512)`
                        : undefined,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  />
                )}
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="relative shrink-0">
                      <Image
                        src={buildAvatarUrl(
                          result.discordUser,
                          result.discordId,
                        )}
                        alt="Avatar"
                        width={64}
                        height={64}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            "https://cdn.discordapp.com/embed/avatars/0.png";
                        }}
                        className="h-16 w-16 rounded-full border-2 border-white/10 object-cover"
                      />
                      {result.discordUser?.bot && (
                        <span className="absolute -bottom-1 -right-1 rounded-md bg-blue-500 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                          BOT
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      {result.discordUser ? (
                        <>
                          <p className="text-lg font-bold leading-tight text-white">
                            {result.discordUser.global_name ??
                              result.discordUser.username}
                          </p>
                          <p className="text-sm text-white/40">
                            @{result.discordUser.username}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/25">
                            <span className="flex items-center gap-1 font-mono">
                              {result.discordId}
                              <CopyButton text={result.discordId} />
                            </span>
                            <span>·</span>
                            <span>
                              Joined Discord {snowflakeDate(result.discordId)}
                            </span>
                          </div>
                          {getFlags(result.discordUser.public_flags).length >
                            0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {getFlags(result.discordUser.public_flags).map(
                                (flag) => (
                                  <span
                                    key={flag}
                                    className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-white/35"
                                  >
                                    {flag}
                                  </span>
                                ),
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <p className="flex items-center gap-2 font-mono text-sm text-white/50">
                            {result.discordId}
                            <CopyButton text={result.discordId} />
                          </p>
                          <p className="mt-1 text-xs text-white/25">
                            Joined Discord {snowflakeDate(result.discordId)}
                          </p>
                          <p className="mt-1.5 text-xs text-white/20">
                            Discord profile unavailable
                          </p>
                        </>
                      )}
                    </div>
                    <div className="shrink-0">
                      {flagged ? (
                        <span className="flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Flagged
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Clean
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {flagged && (
                <div className="flex flex-wrap gap-2">
                  {result.exposes.length > 0 && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.06] px-4 py-2">
                      <AlertTriangle className="h-4 w-4 text-red-400" />
                      <div>
                        <p className="text-lg font-bold leading-none text-red-400">
                          {result.exposes.length}
                        </p>
                        <p className="text-[10px] text-red-400/60">
                          {result.exposes.length === 1 ? "expose" : "exposes"}
                        </p>
                      </div>
                    </div>
                  )}
                  {result.customers.length > 0 && (
                    <div className="flex items-center gap-2 rounded-xl border border-amber-500/15 bg-amber-500/[0.06] px-4 py-2">
                      <ShoppingBag className="h-4 w-4 text-amber-400" />
                      <div>
                        <p className="text-lg font-bold leading-none text-amber-400">
                          {result.customers.length}
                        </p>
                        <p className="text-[10px] text-amber-400/60">
                          {result.customers.length === 1
                            ? "purchase"
                            : "purchases"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {result.customers.length > 0 && (
                <div className="rounded-2xl border border-amber-500/15 bg-amber-500/[0.04] p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-amber-400" />
                    <span className="text-sm font-semibold text-amber-300">
                      Cheat Purchases
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.customers.map((c, i) => (
                      <span
                        key={i}
                        className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.exposes.length > 0 && (
                <div className="space-y-2.5">
                  <p className="px-1 text-[11px] font-semibold uppercase tracking-widest text-white/25">
                    Expose History — {result.exposes.length}{" "}
                    {result.exposes.length === 1 ? "record" : "records"}
                  </p>
                  {result.exposes.map((expose, i) => (
                    <div
                      key={i}
                      className="group rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5 transition-colors hover:border-white/10 hover:bg-white/[0.04]"
                    >
                      <div className="mb-3 flex items-start gap-3">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-red-500/10 text-[10px] font-bold text-red-400">
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium leading-snug text-white">
                            {expose.server}
                          </p>
                          <p className="mt-0.5 text-xs text-white/30">
                            {formatDate(expose.timestamp)}
                          </p>
                        </div>
                      </div>
                      <div className="ml-8 flex flex-wrap gap-2">
                        {expose.exposeWebsite && (
                          <a
                            href={expose.exposeWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-400 transition-all hover:bg-sky-500/20"
                          >
                            <ExternalLink className="h-3 w-3" />
                            View Expose
                          </a>
                        )}
                        {expose.exposeChannelMessageLink && (
                          <a
                            href={expose.exposeChannelMessageLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-white/40 transition-all hover:bg-white/[0.07] hover:text-white/60"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Channel
                          </a>
                        )}
                        {expose.serverMessageLink && (
                          <a
                            href={expose.serverMessageLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-white/40 transition-all hover:bg-white/[0.07] hover:text-white/60"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Server
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {clean && (
                <div className="flex flex-col items-center rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.04] px-6 py-12 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                    <ShieldCheck className="h-7 w-7 text-emerald-400" />
                  </div>
                  <p className="text-base font-semibold text-emerald-400">
                    No records found
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-white/25">
                    This user has no exposes or cheat purchases in the EXPOSE
                    database.
                  </p>
                </div>
              )}
            </div>
          )}

          {!result && !loading && !error && (
            <div className="flex flex-col items-center py-20 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-500/15 bg-sky-500/[0.06]">
                <Search className="h-6 w-6 text-sky-500/50" />
              </div>
              <p className="text-sm font-medium text-white/25">
                Enter a Discord ID above
              </p>
              <p className="mt-1 text-xs text-white/15">
                Checks exposes, bans, and known cheat purchases
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
