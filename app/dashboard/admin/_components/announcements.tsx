"use client";

import { useState, useTransition } from "react";
import { Megaphone, Send, Check } from "lucide-react";

const inputCls =
  "w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-colors";

export default function Announcements() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [href, setHref] = useState("");
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSend() {
    startTransition(async () => {
      const res = await fetch("/api/admin/announce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, href: href || undefined }),
      });
      if (res.ok) {
        setSent(true);
        setTitle("");
        setBody("");
        setHref("");
        setTimeout(() => setSent(false), 3000);
      }
    });
  }

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
      <div className="mb-5 flex items-center gap-2">
        <Megaphone className="h-4 w-4 text-amber-400" />
        <h2 className="font-semibold">Broadcast Announcement</h2>
        <span className="ml-auto text-xs text-white/30">
          Sends to all users
        </span>
      </div>
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs text-white/40">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputCls}
            placeholder="Announcement title"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-white/40">Message</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            className={`${inputCls} resize-none`}
            placeholder="What do you want to announce?"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-white/40">
            Link (optional)
          </label>
          <input
            value={href}
            onChange={(e) => setHref(e.target.value)}
            className={inputCls}
            placeholder="/dashboard/changelogs"
          />
        </div>
        <div className="flex justify-end">
          <button
            onClick={handleSend}
            disabled={isPending || !title || !body}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500/20 px-4 py-2 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-500/30 disabled:opacity-50"
          >
            {sent ? (
              <Check className="h-4 w-4 text-emerald-400" />
            ) : isPending ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-300/20 border-t-amber-300" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {sent ? "Sent!" : isPending ? "Sending…" : "Send to all"}
          </button>
        </div>
      </div>
    </div>
  );
}
