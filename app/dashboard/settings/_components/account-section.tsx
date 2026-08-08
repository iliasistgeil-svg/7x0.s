"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function AccountSection() {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleDelete() {
    setDeleting(true);
    setError("");
    const { error } = await authClient.deleteUser();
    if (error) {
      setError(error.message ?? "Failed to delete account.");
      setDeleting(false);
      setConfirming(false);
      return;
    }
    router.push("/");
  }

  return (
    <section className="rounded-xl border border-red-500/20 bg-red-500/[0.03] p-6">
      <div className="mb-4 flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-red-400" />
        <h2 className="font-semibold text-white">Danger Zone</h2>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-white/70">Delete account</p>
          <p className="text-xs text-white/35">
            Permanently remove your account and all associated data. This cannot
            be undone.
          </p>
        </div>

        {!confirming ? (
          <button
            onClick={() => setConfirming(true)}
            className="shrink-0 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20"
          >
            Delete account
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setConfirming(false)}
              disabled={deleting}
              className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/50 transition-colors hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:opacity-50"
            >
              {deleting ? "Deleting…" : "Confirm delete"}
            </button>
          </div>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </section>
  );
}
