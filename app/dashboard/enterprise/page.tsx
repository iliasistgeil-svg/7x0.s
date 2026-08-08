"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Plus,
  Trash2,
  Loader2,
  Users,
  ShieldCheck,
  Copy,
  Check,
} from "lucide-react";

type Enterprise = {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
};
type Member = {
  id: string;
  enterpriseId: string;
  discordId: string;
  label: string | null;
  addedAt: string;
};

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

function CopyId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="ml-1 inline-flex rounded p-0.5 text-white/20 transition-colors hover:text-white/60"
      title="Copy"
    >
      {copied ? (
        <Check className="h-3 w-3 text-emerald-400" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </button>
  );
}

export default function EnterprisePage() {
  const [enterprise, setEnterprise] = useState<Enterprise | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [discordId, setDiscordId] = useState("");
  const [memberLabel, setMemberLabel] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/enterprise")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setEnterprise(data.enterprise);
          setMembers(Array.isArray(data.members) ? data.members : []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddError(null);
    if (!/^\d{17,20}$/.test(discordId.trim())) {
      setAddError("Enter a valid Discord ID (17–20 digits).");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/enterprise/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discordId: discordId.trim(),
          label: memberLabel.trim() || null,
        }),
      });
      if (!res.ok) {
        const json = await res.json();
        setAddError(json.error ?? "Failed to add.");
        return;
      }
      const fresh = await fetch("/api/enterprise").then((r) => r.json());
      setMembers(Array.isArray(fresh.members) ? fresh.members : []);
      setDiscordId("");
      setMemberLabel("");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(id: string) {
    setPendingRemove((p) => new Set(p).add(id));
    try {
      await fetch("/api/enterprise/members", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId: id }),
      });
      setMembers((prev) => prev.filter((m) => m.id !== id));
    } finally {
      setPendingRemove((p) => {
        const n = new Set(p);
        n.delete(id);
        return n;
      });
    }
  }

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center lg:h-screen">
        <Loader2 className="h-6 w-6 animate-spin text-white/20" />
      </div>
    );
  }

  if (!enterprise) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] flex-col items-center justify-center gap-3 text-center lg:h-screen">
        <Building2 className="h-10 w-10 text-white/10" />
        <p className="text-sm text-white/30">
          You don&rsquo;t own an enterprise.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10">
          <Building2 className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {enterprise.name}
          </h1>
          <p className="text-sm text-white/40">
            Enterprise · {members.length} member
            {members.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Info card */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10">
            <Users className="h-3.5 w-3.5 text-blue-400" />
          </div>
          <p className="text-xl font-bold text-white">{members.length}</p>
          <p className="text-xs text-white/35">Members</p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <p className="text-xl font-bold text-white">{members.length}</p>
          <p className="text-xs text-white/35">Granted Access</p>
        </div>
        <div className="col-span-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 sm:col-span-1">
          <p className="mb-1 text-xs font-medium uppercase tracking-widest text-white/25">
            Enterprise ID
          </p>
          <p className="font-mono text-xs text-white/50 break-all">
            {enterprise.id}
            <CopyId id={enterprise.id} />
          </p>
        </div>
      </div>

      {/* Add member */}
      <div className="mb-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
        <p className="mb-4 text-sm font-semibold text-white">Add Member</p>
        <form onSubmit={handleAdd} className="space-y-2">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={discordId}
              onChange={(e) => setDiscordId(e.target.value.replace(/\D/g, ""))}
              placeholder="Discord ID (17–20 digits)"
              maxLength={20}
              inputMode="numeric"
              className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-white/20"
            />
            <input
              value={memberLabel}
              onChange={(e) => setMemberLabel(e.target.value)}
              placeholder="Label (optional)"
              className="sm:w-36 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-white/20"
            />
            <button
              type="submit"
              disabled={adding || discordId.length < 17}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-blue-500/15 px-4 py-2 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {adding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              Add
            </button>
          </div>
          {addError && <p className="text-xs text-red-400">{addError}</p>}
        </form>
      </div>

      {/* Members list */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
        <p className="mb-4 text-sm font-semibold text-white">
          Members <span className="ml-1 text-white/30">{members.length}</span>
        </p>

        {members.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <Users className="h-7 w-7 text-white/10" />
            <p className="text-sm text-white/25">
              No members yet. Add a Discord ID above.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/10">
                  <Users className="h-3.5 w-3.5 text-blue-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm text-white/80">
                    {m.discordId}
                  </p>
                  {m.label && (
                    <p className="truncate text-xs text-white/40">{m.label}</p>
                  )}
                </div>
                <p className="shrink-0 text-xs text-white/25">
                  {relativeTime(m.addedAt)}
                </p>
                <button
                  onClick={() => handleRemove(m.id)}
                  disabled={pendingRemove.has(m.id)}
                  className="shrink-0 rounded p-1 text-white/20 transition-colors hover:text-red-400 disabled:opacity-40"
                >
                  {pendingRemove.has(m.id) ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
