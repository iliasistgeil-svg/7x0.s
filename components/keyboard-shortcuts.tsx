"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const NAV_SHORTCUTS: Record<string, string> = {
  g1: "/dashboard",
  g2: "/dashboard/ai-chat",
  g4: "/dashboard/how-to",
  g5: "/dashboard/leaderboard",
  gc: "/dashboard/changelogs",
  gs: "/dashboard/settings",
};

export default function KeyboardShortcuts({
  onSearchOpen,
}: {
  onSearchOpen: () => void;
}) {
  const router = useRouter();
  const [gPressed, setGPressed] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    let gTimer: ReturnType<typeof setTimeout>;

    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      const inInput =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        (e.target as HTMLElement).isContentEditable;

      // Search: Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        onSearchOpen();
        return;
      }

      if (inInput) return;

      // ? — show help
      if (e.key === "?") {
        setHelpOpen((o) => !o);
        return;
      }

      // g-prefix navigation
      if (e.key === "g") {
        setGPressed(true);
        gTimer = setTimeout(() => setGPressed(false), 1000);
        return;
      }
      if (gPressed) {
        clearTimeout(gTimer);
        setGPressed(false);
        const combo = `g${e.key}`;
        if (NAV_SHORTCUTS[combo]) {
          router.push(NAV_SHORTCUTS[combo]);
          return;
        }
      }
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(gTimer);
    };
  }, [router, gPressed, onSearchOpen]);

  if (!helpOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setHelpOpen(false)}
      />
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0a] p-6 shadow-2xl">
        <h2 className="mb-4 text-sm font-semibold text-white/70">
          Keyboard Shortcuts
        </h2>
        <div className="space-y-2 text-xs">
          {[
            ["Ctrl+K", "Open search"],
            ["?", "Show/hide this help"],
            ["g 1", "Go to Overview"],
            ["g 2", "Go to AI Chat"],
            ["g 4", "Go to How To"],
            ["g 5", "Go to Leaderboard"],
            ["g c", "Go to Changelogs"],
            ["g s", "Go to Settings"],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="text-white/40">{desc}</span>
              <div className="flex gap-1">
                {key.split(" ").map((k) => (
                  <kbd
                    key={k}
                    className="rounded border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-white/50"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() => setHelpOpen(false)}
          className="mt-5 w-full rounded-lg border border-white/10 py-1.5 text-xs text-white/30 transition-colors hover:bg-white/[0.04] hover:text-white/50"
        >
          Close
        </button>
      </div>
    </div>
  );
}
