"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Send,
  Trash2,
  ArrowRight,
  X,
  Terminal,
} from "lucide-react";
import Link from "next/link";

// ── Guide definitions ─────────────────────────────────────────────────────────

const GUIDES = [
  {
    slug: "hx",
    title: "HX",
    label: "HX CHEATS",
    description: "Detection tips and insights for identifying HX usage during FiveM PC checks.",
    accent: "#3b82f6",
    bg: "from-[#0a0f1a] to-[#060d18]",
  },
  {
    slug: "susano",
    title: "Susano",
    label: "SUSANO",
    description: "Susano detection signatures and player check guide.",
    accent: "#8b5cf6",
    bg: "from-[#0f0a1a] to-[#09060f]",
  },
  {
    slug: "ambani",
    title: "Ambani",
    label: "AMBANI",
    description: "How Ambani works and PC checker identification.",
    accent: "#10b981",
    bg: "from-[#0a1a0f] to-[#06100a]",
  },
  {
    slug: "kazo",
    title: "KaZo",
    label: "KAZO",
    description: "KaZo detection — Teams.exe disguise (846 KB), VMProtect Whisperer family, TEAMS.EXE prefetch + AppData LNK shortcut.",
    accent: "#f59e0b",
    bg: "from-[#1a140a] to-[#100d06]",
  },
  {
    slug: "keyser",
    title: "Keyser",
    label: "KEYSER",
    description: "Keyser detection — loader.exe hashes, api.keyser-dashboard.com memory hits, keyser_dmp RAR drop, DLL artifacts.",
    accent: "#ef4444",
    bg: "from-[#1a0a0a] to-[#100606]",
  },
  {
    slug: "tz-tzx",
    title: "TZ / TZX",
    label: "TZ TZX",
    description: "TZ and TZX variants, behavior patterns and detection.",
    accent: "#06b6d4",
    bg: "from-[#0a171a] to-[#060f10]",
  },
  {
    slug: "seryx",
    title: "Seryx",
    label: "SERYX",
    description: "Seryx architecture and detection methodology.",
    accent: "#ec4899",
    bg: "from-[#1a0a12] to-[#10060b]",
  },
  {
    slug: "color-trigger-bots",
    title: "Color & Trigger Bots",
    label: "TRIGGERBOT",
    description: "Identifying color aim assistance and trigger bot behavior.",
    accent: "#84cc16",
    bg: "from-[#0f1a0a] to-[#0a1006]",
  },
  {
    slug: "bypasses",
    title: "General Bypasses",
    label: "BYPASSES",
    description: "Common bypass techniques during FiveM PC checks.",
    accent: "#f97316",
    bg: "from-[#1a110a] to-[#100b06]",
  },
  {
    slug: "skript-gg",
    title: "Skript.gg",
    label: "SKRIPT.GG",
    description: "Skript.gg detection — TeamSpeak loader disguise and memory string indicators.",
    accent: "#a78bfa",
    bg: "from-[#120a1a] to-[#0b0610]",
  },
  {
    slug: "macho",
    title: "MachoCheats",
    label: "MACHO",
    description: "MachoCheats detection via API strings, lsass memory hits, and RAR temp artifacts.",
    accent: "#fb923c",
    bg: "from-[#1a0e0a] to-[#100806]",
  },
  {
    slug: "unicord",
    title: "Unicord",
    label: "UNICORD",
    description: "Unicord/Unicore detection — build.exe loader, vps.ovh.net DNS hits, Unicore Software Inc. lsass string, inpoutx64.sys kernel driver.",
    accent: "#6366f1",
    bg: "from-[#0a0b1a] to-[#060710]",
  },
  {
    slug: "mr-cheat",
    title: "Mr.Cheat",
    label: "MR.CHEAT",
    description: "Mr.Cheat (mrcheat.cc) detection — Loader.exe VMProtect bundle, api2.mrcheat-api.ir DNS, OpenSSL + VMProtectSDK64.dll artifacts.",
    accent: "#e11d48",
    bg: "from-[#1a0810] to-[#10050a]",
  },
  {
    slug: "bang-service",
    title: "Bang Service",
    label: "BANG SERVICE",
    description: "Bang Service TriggerBot detection — Bang Keyboardtweak.exe disguise, 26 MB PE overlay, DPS timestamp, prefetch artifact.",
    accent: "#f59e0b",
    bg: "from-[#1a1200] to-[#100d00]",
  },
  {
    slug: "flyside",
    title: "Flyside",
    label: "FLYSIDE",
    description: "Flyside detection — cmd.exe disguise (16 MB), Tedy trojan family, HWID console loader, BAM/DAM execution path, USN rename.",
    accent: "#22d3ee",
    bg: "from-[#021a1a] to-[#011010]",
  },
  {
    slug: "redengine",
    title: "RedEngine",
    label: "REDENGINE",
    description: "RedEngine detection — Chaga.exe loader, falcon.redengine.eu DNS hits, Windows Defender Trojan:Win64/ZusyIrfn.",
    accent: "#dc2626",
    bg: "from-[#1a0808] to-[#100505]",
  },
  {
    slug: "gosth",
    title: "Gosth",
    label: "GOSTH",
    description: "Gosth detection — launcher.exe from cdn.gosth.ltd, DiagTrack detection method, prefetch and .tmp GUID artifacts.",
    accent: "#64748b",
    bg: "from-[#0d0f12] to-[#080a0c]",
  },
] as const;

type Slug = (typeof GUIDES)[number]["slug"];

// ── Types ─────────────────────────────────────────────────────────────────────

interface Reaction {
  helpful: number;
  notHelpful: number;
  mine: boolean | null;
}

interface Comment {
  id: string;
  userId: string;
  userName: string | null;
  userImage: string | null;
  guideSlug: string;
  body: string;
  createdAt: string;
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 3_600_000) return `${Math.max(1, Math.floor(diff / 60_000))}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

// ── Detail panel ──────────────────────────────────────────────────────────────

function DetailPanel({
  guide,
  done,
  bookmarked,
  onToggleDone,
  onToggleBookmark,
  onClose,
}: {
  guide: (typeof GUIDES)[number];
  done: boolean;
  bookmarked: boolean;
  onToggleDone: (slug: string) => void;
  onToggleBookmark: (slug: string) => void;
  onClose: () => void;
}) {
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentInput, setCommentInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/guides/${guide.slug}/reaction`).then((r) => r.json()),
      fetch(`/api/guides/${guide.slug}/comments`).then((r) => r.json()),
    ]).then(([rx, cm]) => {
      setReaction(rx);
      if (Array.isArray(cm)) setComments(cm);
    });
    fetch(`/api/guides/${guide.slug}/view`, { method: "POST" });
  }, [guide.slug]);

  async function handleReaction(helpful: boolean) {
    const isSame = reaction?.mine === helpful;
    const res = await fetch(`/api/guides/${guide.slug}/reaction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ helpful: isSame ? null : helpful }),
    });
    if (res.ok) setReaction(await res.json());
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentInput.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch(`/api/guides/${guide.slug}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: commentInput.trim() }),
    });
    if (res.ok) {
      const c = await res.json();
      setComments((prev) => [...prev, c]);
      setCommentInput("");
    }
    setSubmitting(false);
  }

  async function deleteComment(id: string) {
    await fetch(`/api/guides/${guide.slug}/comments`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setComments((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="col-span-full rounded-2xl border border-white/10 bg-[#080808] overflow-hidden">
      {/* Detail header */}
      <div
        className={`relative flex items-center justify-between px-5 py-4 bg-gradient-to-r ${guide.bg} border-b border-white/[0.06]`}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: `${guide.accent}20`, border: `1px solid ${guide.accent}30` }}
          >
            <Terminal className="h-4 w-4" style={{ color: guide.accent }} />
          </div>
          <div>
            <p className="text-sm font-bold text-white">{guide.title}</p>
            <p className="text-xs text-white/40">{guide.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleDone(guide.slug)}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs transition-colors hover:bg-white/5"
            style={done ? { borderColor: `${guide.accent}40`, color: guide.accent } : { color: "rgba(255,255,255,0.4)" }}
          >
            {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
            {done ? "Completed" : "Mark complete"}
          </button>
          <button
            onClick={() => onToggleBookmark(guide.slug)}
            className="rounded-lg border border-white/10 p-1.5 text-white/30 hover:text-yellow-400 transition-colors"
          >
            {bookmarked ? <BookmarkCheck className="h-4 w-4 text-yellow-400" /> : <Bookmark className="h-4 w-4" />}
          </button>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 p-1.5 text-white/30 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Reactions + comments */}
      <div className="px-5 py-5 space-y-5">
        {/* Reactions */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/30">Was this helpful?</span>
          <button
            onClick={() => handleReaction(true)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors ${
              reaction?.mine === true
                ? "border-green-500/30 bg-green-500/10 text-green-400"
                : "border-white/10 text-white/40 hover:border-green-500/20 hover:text-green-400"
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            {reaction?.helpful ?? 0}
          </button>
          <button
            onClick={() => handleReaction(false)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors ${
              reaction?.mine === false
                ? "border-red-500/30 bg-red-500/10 text-red-400"
                : "border-white/10 text-white/40 hover:border-red-500/20 hover:text-red-400"
            }`}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
            {reaction?.notHelpful ?? 0}
          </button>
        </div>

        {/* Comments */}
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-xs text-white/25">
            <MessageSquare className="h-3.5 w-3.5" />
            {comments.length} comment{comments.length !== 1 ? "s" : ""}
          </p>

          {comments.map((c) => (
            <div key={c.id} className="flex gap-3 group">
              {c.userImage ? (
                <img src={c.userImage} alt="" className="h-6 w-6 rounded-full shrink-0 mt-0.5" />
              ) : (
                <div className="h-6 w-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white/50 shrink-0 mt-0.5">
                  {c.userName?.[0]?.toUpperCase() ?? "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-white/70">{c.userName ?? "Unknown"}</span>
                  <span className="text-[10px] text-white/25">{relativeTime(c.createdAt)}</span>
                  <button
                    onClick={() => deleteComment(c.id)}
                    className="ml-auto opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-xs text-white/50 mt-0.5 break-words">{c.body}</p>
              </div>
            </div>
          ))}

          <form onSubmit={submitComment} className="flex gap-2 pt-1">
            <input
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Add a comment…"
              className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white placeholder:text-white/25 outline-none focus:border-white/20"
            />
            <button
              type="submit"
              disabled={!commentInput.trim() || submitting}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-white/50 hover:text-white transition-colors disabled:opacity-30"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Guide preview images ──────────────────────────────────────────────────────

const GUIDE_IMAGES: Partial<Record<string, string>> = {
  hx:       "/assets/HXFiveMSoftware.png",
  susano:   "/assets/SusanoFiveMSoftware.png",
  ambani:   "/assets/AmbaniFiveMSoftware.png",
  kazo:     "/assets/KazoFiveMSoftware.png",
  keyser:   "/assets/KeyserFiveMSoftware.png",
  seryx:    "/assets/SeryxFiveMSoftware.png",
  "tz-tzx": "/assets/TZFiveMSoftware.png",
};

// ── Guide card ────────────────────────────────────────────────────────────────

function GuideCard({
  guide,
  done,
  bookmarked,
}: {
  guide: (typeof GUIDES)[number];
  done: boolean;
  bookmarked: boolean;
}) {
  const previewImg = GUIDE_IMAGES[guide.slug];

  return (
    <Link
      href={`/dashboard/how-to/${guide.slug}`}
      id={guide.slug}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] text-left transition-all duration-200 hover:border-white/15"
      style={{ background: "linear-gradient(135deg, #0c0c0c 0%, #080808 100%)" }}
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${guide.bg}`} />

      {/* Preview image or decorative label */}
      {previewImg ? (
        <div className="relative h-32 w-full overflow-hidden shrink-0">
          <img
            src={previewImg}
            alt={guide.title}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80" />
          <div className="absolute top-2 right-2 flex items-center gap-1.5">
            {bookmarked && <BookmarkCheck className="h-3.5 w-3.5 text-yellow-400 drop-shadow" />}
            {done && <CheckCircle2 className="h-3.5 w-3.5 drop-shadow" style={{ color: guide.accent }} />}
          </div>
        </div>
      ) : (
        <div
          className="absolute inset-x-0 -top-3 px-3 select-none font-black leading-none tracking-tighter opacity-[0.09] pointer-events-none whitespace-nowrap text-right overflow-hidden"
          style={{
            color: guide.accent,
            fontSize: `${Math.max(1.8, 5.5 - guide.label.length * 0.24)}rem`,
          }}
        >
          {guide.label}
        </div>
      )}

      {/* Content */}
      <div className="relative flex flex-1 flex-col p-4 gap-3">
        {!previewImg && (
          <div className="flex items-center justify-between">
            <div
              className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-mono font-medium"
              style={{ background: `${guide.accent}15`, color: guide.accent }}
            >
              <Terminal className="h-3 w-3" />
              {">_"}
            </div>
            <div className="flex items-center gap-1.5">
              {bookmarked && <BookmarkCheck className="h-3.5 w-3.5 text-yellow-400" />}
              {done && <CheckCircle2 className="h-3.5 w-3.5" style={{ color: guide.accent }} />}
            </div>
          </div>
        )}

        {!previewImg && <div className="flex-1" />}

        <div>
          <p className="text-sm font-bold text-white">{guide.title}</p>
          <p className="mt-1 text-xs text-white/40 leading-relaxed line-clamp-2">
            {guide.description}
          </p>
        </div>

        <div
          className="flex items-center gap-1 text-xs font-medium"
          style={{ color: guide.accent }}
        >
          Learn more
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

type Filter = "all" | "completed" | "bookmarked";

export default function HowToPage() {
  const [progress, setProgress] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    Promise.all([
      fetch("/api/guides/hx/progress").then((r) => r.json()),
      fetch("/api/guides/hx/bookmark").then((r) => r.json()),
    ]).then(([prog, book]) => {
      if (Array.isArray(prog)) setProgress(prog);
      if (Array.isArray(book)) setBookmarks(book);
    });
  }, []);

  const filtered = GUIDES.filter((g) => {
    if (filter === "completed") return progress.includes(g.slug);
    if (filter === "bookmarked") return bookmarks.includes(g.slug);
    return true;
  });

  const completedCount = progress.filter((s) => GUIDES.some((g) => g.slug === s)).length;

  return (
    <div className="flex flex-col gap-6 px-6 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10">
            <BookOpen className="h-5 w-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">How To</h1>
            <p className="text-xs text-white/40">{completedCount}/{GUIDES.length} guides completed</p>
          </div>
        </div>
        <div className="hidden sm:flex flex-col items-end gap-1.5">
          <span className="text-[10px] text-white/25">
            {Math.round((completedCount / GUIDES.length) * 100)}%
          </span>
          <div className="w-32 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${(completedCount / GUIDES.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-1 rounded-lg border border-white/10 bg-white/[0.02] p-1 w-fit">
        {(["all", "completed", "bookmarked"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              filter === f ? "bg-white/[0.08] text-white" : "text-white/40 hover:text-white/60"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex items-center justify-center py-16 text-sm text-white/25">
          No guides in this filter
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((guide) => (
            <GuideCard
              key={guide.slug}
              guide={guide}
              done={progress.includes(guide.slug)}
              bookmarked={bookmarks.includes(guide.slug)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
