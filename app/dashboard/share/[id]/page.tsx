import { notFound } from "next/navigation";
import { getShareableCheck } from "@/lib/check-history";
import Header from "@/components/header";
import {
  AlertTriangle,
  ShieldCheck,
  ExternalLink,
  ShoppingBag,
} from "lucide-react";

function snowflakeDate(id: string) {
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

export default async function SharePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const entry = await getShareableCheck(id);
  if (!entry) notFound();

  const data = JSON.parse(entry.data);
  const flagged = entry.exposeCount > 0 || entry.customerCount > 0;

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />
      <main className="mx-auto max-w-2xl px-6 pb-24 pt-28">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Check Result</h1>
            <p className="text-sm text-white/35">
              Shared from 7x0 · {formatDate(entry.createdAt)}
            </p>
          </div>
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

        {/* User card */}
        <div className="mb-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
          <div className="flex items-center gap-4">
            {entry.avatarUrl && (
              <img
                src={entry.avatarUrl}
                alt="Avatar"
                className="h-14 w-14 rounded-full border border-white/10 object-cover"
              />
            )}
            <div>
              <p className="text-lg font-bold">
                {entry.displayName ?? entry.targetId}
              </p>
              <p className="font-mono text-sm text-white/40">
                {entry.targetId}
              </p>
              <p className="mt-1 text-xs text-white/25">
                Joined Discord {snowflakeDate(entry.targetId)}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        {flagged && (
          <div className="mb-4 flex flex-wrap gap-2">
            {entry.exposeCount > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.06] px-4 py-2">
                <AlertTriangle className="h-4 w-4 text-red-400" />
                <div>
                  <p className="text-lg font-bold leading-none text-red-400">
                    {entry.exposeCount}
                  </p>
                  <p className="text-[10px] text-red-400/60">
                    {entry.exposeCount === 1 ? "expose" : "exposes"}
                  </p>
                </div>
              </div>
            )}
            {entry.customerCount > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/15 bg-amber-500/[0.06] px-4 py-2">
                <ShoppingBag className="h-4 w-4 text-amber-400" />
                <div>
                  <p className="text-lg font-bold leading-none text-amber-400">
                    {entry.customerCount}
                  </p>
                  <p className="text-[10px] text-amber-400/60">
                    {entry.customerCount === 1 ? "purchase" : "purchases"}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cheat purchases */}
        {data.customers?.length > 0 && (
          <div className="mb-4 rounded-2xl border border-amber-500/15 bg-amber-500/[0.04] p-5">
            <div className="mb-3 flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-semibold text-amber-300">
                Cheat Purchases
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.customers.map((c: string, i: number) => (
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

        {/* Exposes */}
        {data.exposes?.length > 0 && (
          <div className="space-y-2.5">
            <p className="px-1 text-[11px] font-semibold uppercase tracking-widest text-white/25">
              Expose History — {data.exposes.length}{" "}
              {data.exposes.length === 1 ? "record" : "records"}
            </p>
            {data.exposes.map((expose: any, i: number) => (
              <div
                key={i}
                className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5"
              >
                <div className="mb-3 flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-red-500/10 text-[10px] font-bold text-red-400">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">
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
                      className="flex items-center gap-1.5 rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-400 hover:bg-sky-500/20"
                    >
                      <ExternalLink className="h-3 w-3" /> View Expose
                    </a>
                  )}
                  {expose.exposeChannelMessageLink && (
                    <a
                      href={expose.exposeChannelMessageLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-white/40 hover:bg-white/[0.07]"
                    >
                      <ExternalLink className="h-3 w-3" /> Channel
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!flagged && (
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
      </main>
    </div>
  );
}
