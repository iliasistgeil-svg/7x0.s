"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Search, Clock, User, BookOpen, X, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

type SearchResult =
  | {
      type: "history";
      id: string;
      targetId: string;
      displayName: string | null;
      verdict: string;
      createdAt: string;
    }
  | { type: "guide"; slug: string; title: string; description: string }
  | { type: "nav"; href: string; label: string };

const GUIDES: { slug: string; title: string; description: string }[] = [
  {
    slug: "hx",
    title: "HX",
    description: "Detection tips for HX usage during FiveM PC checks",
  },
  {
    slug: "susano",
    title: "Susano",
    description: "Susano detection signatures and player check guide",
  },
  {
    slug: "ambani",
    title: "Ambani",
    description: "How Ambani works and PC checker identification",
  },
  {
    slug: "kazo",
    title: "KaZo",
    description: "KaZo detection — Teams.exe disguise (846 KB), VMProtect Whisperer family, TEAMS.EXE prefetch + AppData LNK shortcut",
  },
  {
    slug: "keyser",
    title: "Keyser",
    description: "Keyser detection — loader.exe hashes, api.keyser-dashboard.com memory hits, keyser_dmp RAR drop, DLL artifacts",
  },
  {
    slug: "tz-tzx",
    title: "TZ / TZX",
    description: "TZ and TZX variants, behavior patterns and detection",
  },
  {
    slug: "seryx",
    title: "Seryx",
    description: "Seryx architecture and detection methodology",
  },
  {
    slug: "color-trigger-bots",
    title: "Color & Trigger Bots",
    description: "Identifying color aim assistance and trigger bot behavior",
  },
  {
    slug: "bypasses",
    title: "General Bypasses",
    description: "Common bypass techniques during FiveM PC checks",
  },
  {
    slug: "skript-gg",
    title: "Skript.gg",
    description: "Skript.gg detection — TeamSpeak loader disguise and memory string indicators",
  },
  {
    slug: "macho",
    title: "MachoCheats",
    description: "MachoCheats detection via API strings, lsass memory hits, and RAR temp artifacts",
  },
  {
    slug: "unicord",
    title: "Unicord",
    description: "Unicord/Unicore detection — build.exe loader, vps.ovh.net DNS, Unicore Software Inc. lsass string, inpoutx64.sys kernel driver",
  },
  {
    slug: "mr-cheat",
    title: "Mr.Cheat",
    description: "Mr.Cheat (mrcheat.cc) — Loader.exe VMProtect bundle, api2.mrcheat-api.ir DNS, OpenSSL + VMProtectSDK64.dll artifacts",
  },
  {
    slug: "redengine",
    title: "RedEngine",
    description: "RedEngine detection — Chaga.exe loader, falcon.redengine.eu DNS hits, Windows Defender Trojan:Win64/ZusyIrfn",
  },
  {
    slug: "gosth",
    title: "Gosth",
    description: "Gosth detection — launcher.exe from cdn.gosth.ltd, DiagTrack detection method, prefetch and .tmp GUID artifacts",
  },
  {
    slug: "bang-service",
    title: "Bang Service",
    description: "Bang Service TriggerBot — Bang Keyboardtweak.exe disguise, 26 MB PE overlay, DPS 2026/01/17:15:07:07, prefetch artifact",
  },
  {
    slug: "flyside",
    title: "Flyside",
    description: "Flyside detection — cmd.exe disguise (16 MB tedy trojan), HWID console loader, BAM/DAM execution path, USN rename",
  },
];

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/ai-chat", label: "AI Chat" },
  { href: "/dashboard/how-to", label: "How To" },
  { href: "/dashboard/leaderboard", label: "Leaderboard" },
  { href: "/dashboard/changelogs", label: "Changelogs" },
  { href: "/dashboard/tools", label: "Tools" },
  { href: "/dashboard/settings", label: "Settings" },
];

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export default function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [selected, setSelected] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      fetch("/api/check-history")
        .then((r) => r.json())
        .then((data) =>
          setHistory(Array.isArray(data) ? data.slice(0, 20) : []),
        );
    }
  }, [open]);

  const q = query.toLowerCase();

  const results: SearchResult[] = q
    ? [
        ...NAV_ITEMS.filter((n) => n.label.toLowerCase().includes(q)).map(
          (n): SearchResult => ({ type: "nav", href: n.href, label: n.label }),
        ),
        ...GUIDES.filter(
          (g) =>
            g.title.toLowerCase().includes(q) ||
            g.description.toLowerCase().includes(q),
        ).map((g): SearchResult => ({ type: "guide", ...g })),
        ...history
          .filter(
            (h) =>
              h.targetId.includes(q) ||
              h.displayName?.toLowerCase().includes(q),
          )
          .slice(0, 5)
          .map((h): SearchResult => ({ type: "history", ...h })),
      ]
    : [
        ...NAV_ITEMS.slice(0, 4).map(
          (n): SearchResult => ({ type: "nav", href: n.href, label: n.label }),
        ),
        ...history
          .slice(0, 5)
          .map((h): SearchResult => ({ type: "history", ...h })),
      ];

  const navigate = useCallback(
    (r: SearchResult) => {
      if (r.type === "nav") router.push(r.href);
      else if (r.type === "guide") router.push(`/dashboard/how-to#${r.slug}`);
      else if (r.type === "history") router.push(`/dashboard/check-user`);
      onClose();
    },
    [router, onClose],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!open) return;
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, results.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
      }
      if (e.key === "Enter" && results[selected]) navigate(results[selected]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, selected, navigate, onClose]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0a] shadow-2xl">
        {/* Input */}
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-white/30" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, guides, check history…"
            className="flex-1 bg-transparent text-sm text-white placeholder-white/25 outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-white/20 hover:text-white/50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-white/25">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-2">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-white/25">
              No results for &ldquo;{query}&rdquo;
            </p>
          ) : (
            results.map((r, i) => {
              const active = i === selected;
              return (
                <button
                  key={i}
                  onClick={() => navigate(r)}
                  onMouseEnter={() => setSelected(i)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${active ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"}`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                      r.type === "guide"
                        ? "border-indigo-500/20 bg-indigo-500/10"
                        : r.type === "history"
                          ? "border-sky-500/20 bg-sky-500/10"
                          : "border-white/[0.08] bg-white/[0.03]"
                    }`}
                  >
                    {r.type === "guide" ? (
                      <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
                    ) : r.type === "history" ? (
                      <User className="h-3.5 w-3.5 text-sky-400" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 text-white/30" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white/80">
                      {r.type === "history"
                        ? (r.displayName ?? r.targetId)
                        : r.type === "guide"
                          ? r.title
                          : r.label}
                    </p>
                    <p className="truncate text-[11px] text-white/30">
                      {r.type === "history"
                        ? `${r.verdict === "flagged" ? "Flagged" : "Clean"} · ${relativeTime(r.createdAt)}`
                        : r.type === "guide"
                          ? r.description
                          : r.href}
                    </p>
                  </div>
                  {active && (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/20" />
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="border-t border-white/[0.04] px-4 py-2 flex gap-3 text-[10px] text-white/20">
          <span>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1">
              ↑↓
            </kbd>{" "}
            navigate
          </span>
          <span>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1">
              ↵
            </kbd>{" "}
            open
          </span>
          <span>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1">
              ESC
            </kbd>{" "}
            close
          </span>
        </div>
      </div>
    </div>
  );
}
