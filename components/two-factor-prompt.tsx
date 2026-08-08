"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldAlert, X } from "lucide-react";

const DISMISSED_KEY = "2fa-prompt-dismissed";

export default function TwoFactorPrompt() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(DISMISSED_KEY) === "1") setDismissed(true);
  }, []);

  if (dismissed) return null;

  return (
    <div className="flex items-center gap-3 border-b border-amber-500/20 bg-amber-500/[0.06] px-5 py-2.5">
      <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
      <p className="flex-1 text-xs text-amber-300/80">
        Your account isn&rsquo;t protected by two-factor authentication.{" "}
        <Link
          href="/dashboard/settings"
          className="font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200"
        >
          Set it up now
        </Link>
      </p>
      <button
        onClick={() => {
          localStorage.setItem(DISMISSED_KEY, "1");
          setDismissed(true);
        }}
        className="shrink-0 text-amber-400/40 transition-colors hover:text-amber-400"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
