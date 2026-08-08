import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getChangelogs } from "@/lib/changelogs";
import { db } from "@/lib/db";
import { ScrollText, ChevronRight, Trophy } from "lucide-react";
import Link from "next/link";
import ToolGrid from "./_components/tool-grid";

function getGreeting() {
  const hour = new Date().getUTCHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function OverviewPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const changelogs = await getChangelogs();
  const latest = changelogs[0];
  const user = session!.user;

  const [quizScore, topPlayers] = await Promise.all([
    db
      .selectFrom("quiz_score")
      .select(["xp", "correct", "total"])
      .where("userId", "=", user.id)
      .executeTakeFirst(),

    db
      .selectFrom("quiz_score")
      .innerJoin("user", "user.id", "quiz_score.userId")
      .select(["user.name", "user.image", "quiz_score.correct", "quiz_score.xp"])
      .orderBy("quiz_score.correct", "desc")
      .limit(3)
      .execute(),
  ]);

  const quizAccuracy =
    quizScore && quizScore.total > 0
      ? Math.round((quizScore.correct / quizScore.total) * 100)
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name ?? "Avatar"}
              className="h-10 w-10 rounded-full"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-sm font-bold text-white/60">
              {user.name?.[0]?.toUpperCase() ?? "?"}
            </div>
          )}
          <div>
            <p className="text-[11px] font-medium uppercase tracking-widest text-white/30">
              {getGreeting()}
            </p>
            <h1 className="text-lg font-semibold text-white leading-tight">
              {user.name}
            </h1>
          </div>
        </div>

      </div>

      {/* ── Tool grid ───────────────────────────────────────────────────── */}
      <div className="mb-4">
        <ToolGrid />
      </div>

      {/* ── Leaderboard + Changelog ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">

        {/* Leaderboard */}
        <Link
          href="/dashboard/leaderboard"
          className="group col-span-1 sm:col-span-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 transition-colors hover:bg-white/[0.04]"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-yellow-400/70" />
              <span className="text-sm font-semibold text-white">Leaderboard</span>
            </div>
            <ChevronRight className="h-4 w-4 text-white/15 transition-transform group-hover:translate-x-0.5" />
          </div>
          {topPlayers.length > 0 ? (
            <div className="space-y-3">
              {topPlayers.map((p, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <span
                    className={`w-5 text-xs font-bold tabular-nums ${
                      i === 0 ? "text-yellow-400" : i === 1 ? "text-slate-400" : "text-amber-700"
                    }`}
                  >
                    {i + 1}
                  </span>
                  {p.image ? (
                    <img src={p.image} alt="" className="h-5 w-5 rounded-full" />
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-white/10 flex items-center justify-center text-[8px] text-white/40">
                      {p.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                  )}
                  <span className="flex-1 truncate text-xs text-white/60">{p.name ?? "Unknown"}</span>
                  <span className="text-xs font-semibold text-green-400/80">{p.correct}✓</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-white/25">No scores yet.</p>
          )}
        </Link>

        {/* Latest changelog */}
        <div className="col-span-1 sm:col-span-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ScrollText className="h-4 w-4 text-white/30" />
              <span className="text-sm font-semibold text-white">Latest Update</span>
            </div>
            <Link
              href="/dashboard/changelogs"
              className="flex items-center gap-1 text-xs text-white/25 transition-colors hover:text-white/50"
            >
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {latest ? (
            <>
              <div className="flex items-center gap-2 mb-3">
                <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-blue-400">
                  {latest.version}
                </span>
                <span className="text-xs text-white/25">{latest.date}</span>
              </div>
              <p className="text-sm font-semibold text-white mb-2">{latest.title}</p>
              <p className="text-xs leading-relaxed text-white/40 line-clamp-3">{latest.content}</p>
              {changelogs.length > 1 && (
                <div className="mt-4 space-y-2 border-t border-white/[0.04] pt-4">
                  {changelogs.slice(1, 3).map((log) => (
                    <div key={log.id} className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-white/20">{log.version}</span>
                      <span className="flex-1 truncate text-xs text-white/30">{log.title}</span>
                      <span className="shrink-0 text-[11px] text-white/20">{log.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-white/25">No updates yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
