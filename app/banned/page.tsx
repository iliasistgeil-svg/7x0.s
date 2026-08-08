import { Ban, ArrowLeft } from "lucide-react";
import Link from "next/link";

type Props = {
  searchParams: Promise<{ reason?: string }>;
};

export default async function BannedPage({ searchParams }: Props) {
  const { reason } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-white">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
          <Ban className="h-8 w-8 text-red-400" />
        </div>

        <h1 className="mb-2 text-2xl font-bold tracking-tight">
          You&apos;ve Been Banned
        </h1>
        <p className="mb-2 text-sm leading-relaxed text-white/50">
          Your account has been suspended and you can no longer access the
          dashboard.
        </p>
        {reason && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-red-400/60">
              Reason
            </p>
            <p className="mt-1 text-sm text-white/70">{reason}</p>
          </div>
        )}

        <div className="flex flex-col items-center gap-3">
          <a
            href="https://discord.gg/jsEB4BVa4"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-500/15 px-6 py-3 text-sm font-semibold text-blue-400 transition-colors hover:bg-blue-500/25"
          >
            Appeal on Discord
          </a>
          <Link
            href="/login"
            className="flex items-center gap-1.5 text-sm text-white/30 transition-colors hover:text-white/60"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
