"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Users,
  Search,
  ShieldAlert,
  BookOpen,
  Loader2,
} from "lucide-react";

type AnalyticsData = {
  totalChecks: number;
  totalUsers: number;
  flaggedChecks: number;
  guideViews: { guideSlug: string; views: number }[];
  checksByDay: Record<string, number>;
};

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div
        className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${color}`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
      <p className="mt-0.5 text-xs text-white/40">{label}</p>
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-white/20" />
      </div>
    );

  if (!data) return null;

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86_400_000);
    return d.toISOString().slice(0, 10);
  });
  const maxChecks = Math.max(...days.map((d) => data.checksByDay[d] ?? 0), 1);

  return (
    <div className="space-y-5">
      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          icon={Users}
          label="Total members"
          value={data.totalUsers}
          color="bg-blue-500/10 text-blue-400"
        />
        <StatCard
          icon={Search}
          label="Total checks"
          value={data.totalChecks}
          color="bg-sky-500/10 text-sky-400"
        />
        <StatCard
          icon={ShieldAlert}
          label="Flagged users"
          value={data.flaggedChecks}
          color="bg-red-500/10 text-red-400"
        />
      </div>

      {/* Checks per day */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-blue-400" />
          <h3 className="text-sm font-semibold text-white/70">
            Checks — last 7 days
          </h3>
        </div>
        <div className="flex h-28 items-end gap-2">
          {days.map((day) => {
            const count = data.checksByDay[day] ?? 0;
            const height = Math.max(
              (count / maxChecks) * 100,
              count > 0 ? 8 : 2,
            );
            return (
              <div
                key={day}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <span className="text-[9px] text-white/20">
                  {count > 0 ? count : ""}
                </span>
                <div
                  className="w-full rounded-sm bg-blue-500/40 transition-all"
                  style={{ height: `${height}%` }}
                />
                <span className="text-[9px] text-white/20">{day.slice(5)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Guide views */}
      {data.guideViews.length > 0 && (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white/70">
              Top guides by views
            </h3>
          </div>
          <div className="space-y-2">
            {data.guideViews.map((g) => (
              <div key={g.guideSlug} className="flex items-center gap-3">
                <span className="flex-1 truncate text-sm text-white/60">
                  {g.guideSlug}
                </span>
                <span className="text-sm font-semibold text-white">
                  {Number(g.views).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
