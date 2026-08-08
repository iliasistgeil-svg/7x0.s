import { ShieldX, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NoAccessPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-white">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
          <ShieldX className="h-8 w-8 text-red-400" />
        </div>

        <h1 className="mb-2 text-2xl font-bold tracking-tight">
          Access Restricted
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-white/50">
          Your account is not on the access list. Contact a server admin in the
          7x0 Discord to request access.
        </p>

        <div className="flex flex-col items-center gap-3">
          <a
            href="https://discord.gg/jsEB4BVa4"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-500/15 px-6 py-3 text-sm font-semibold text-blue-400 transition-colors hover:bg-blue-500/25"
          >
            Join the Discord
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
