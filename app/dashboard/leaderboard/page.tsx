"use client";

import { useEffect, useState } from "react";
import { Trophy, Search, ShieldAlert, Loader2, Zap, CheckCircle } from "lucide-react";
import Image from "next/image";

type LeaderboardEntry = {
  userId: string;
  name: string | null;
  image: string | null;
  totalChecks: number;
  totalExposes: number;
  quizXp: number;
  quizCorrect: number;
  quizTotal: number;
};

const medalColors = ["text-yellow-400", "text-slate-300", "text-amber-600"];

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((data) => setEntries(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-yellow-500/20 bg-yellow-500/10">
          <Trophy className="h-5 w-5 text-yellow-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leaderboard</h1>
          <p className="text-sm text-white/40">
            Ranked by most correct quiz answers
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-6 w-6 animate-spin text-white/20" />
        </div>
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-24 text-center">
          <Search className="h-10 w-10 text-white/10" />
          <p className="text-sm text-white/30">
            No quiz scores yet — take the quiz first!
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry, i) => {
            const accuracy =
              entry.quizTotal > 0
                ? Math.round((entry.quizCorrect / entry.quizTotal) * 100)
                : 0;
            return (
              <div
                key={entry.userId}
                className={`flex items-center gap-4 rounded-xl border px-5 py-4 transition-colors ${
                  i === 0
                    ? "border-yellow-500/20 bg-yellow-500/[0.04]"
                    : i === 1
                      ? "border-slate-400/20 bg-slate-400/[0.03]"
                      : i === 2
                        ? "border-amber-700/20 bg-amber-700/[0.03]"
                        : "border-white/[0.06] bg-white/[0.02]"
                }`}
              >
                {/* Rank */}
                <div className="w-8 shrink-0 text-center">
                  {i < 3 ? (
                    <Trophy className={`mx-auto h-5 w-5 ${medalColors[i]}`} />
                  ) : (
                    <span className="text-sm font-bold text-white/25">
                      #{i + 1}
                    </span>
                  )}
                </div>

                {/* Avatar */}
                {entry.image ? (
                  <Image
                    src={entry.image}
                    alt={entry.name ?? "User"}
                    width={36}
                    height={36}
                    className="h-9 w-9 shrink-0 rounded-full border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-sm font-bold text-blue-400">
                    {entry.name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                )}

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className="truncate font-semibold text-white">
                    {entry.name ?? "Unknown"}
                  </p>
                  <p className="text-[11px] text-white/30">{accuracy}% accuracy</p>
                </div>

                {/* Stats */}
                <div className="flex shrink-0 items-center gap-4 text-right">
                  {/* Correct answers — primary stat */}
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-green-400/60" />
                    <div>
                      <p className="text-lg font-bold text-green-400">
                        {entry.quizCorrect}
                      </p>
                      <p className="text-[10px] text-green-400/40 uppercase tracking-wide">
                        correct
                      </p>
                    </div>
                  </div>

                  {/* XP */}
                  {entry.quizXp > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Zap className="h-4 w-4 text-yellow-400/60" />
                      <div>
                        <p className="text-base font-bold text-yellow-400">
                          {entry.quizXp.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-yellow-400/40 uppercase tracking-wide">
                          xp
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Flagged */}
                  {entry.totalExposes > 0 && (
                    <div className="flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4 text-red-400/60" />
                      <div>
                        <p className="text-base font-bold text-red-400">
                          {entry.totalExposes.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-red-400/40 uppercase tracking-wide">
                          flagged
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
