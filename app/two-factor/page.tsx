"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function TwoFactorPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) return;
    setLoading(true);
    setError("");
    const { data, error } = await (authClient as any).twoFactor.verifyTotp({
      code,
    });
    setLoading(false);
    if (error || !data) {
      setError("Invalid code. Please try again.");
      setCode("");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4">
      <div className="w-full max-w-sm space-y-8 text-center">
        <div className="space-y-2">
          <h1 className="bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_40%,#3b82f6_100%)] bg-clip-text text-3xl font-black italic text-transparent">
            7x0
          </h1>
          <p className="text-sm text-gray-400">Two-factor verification</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8">
          <div className="mb-6 flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/15">
              <ShieldCheck className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Authenticator code
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Enter the 6-digit code from your authenticator app.
              </p>
            </div>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              autoFocus
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] text-white placeholder-white/20 outline-none focus:border-blue-500/60 transition-colors"
            />

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={code.length !== 6 || loading}
              className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Verifying…" : "Verify"}
            </button>
          </form>
        </div>

        <Link
          href="/two-factor/recover"
          className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
        >
          Forgot authenticator code?
        </Link>
      </div>
    </div>
  );
}
