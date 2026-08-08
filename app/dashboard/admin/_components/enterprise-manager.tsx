"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Plus,
  Trash2,
  Loader2,
  ChevronDown,
  ChevronUp,
  Users,
  Search,
} from "lucide-react";
import Image from "next/image";

type Enterprise = {
  id: string;
  name: string;
  ownerId: string;
  ownerName: string | null;
  ownerImage: string | null;
  createdAt: string;
  memberCount: number;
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
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

function MemberRow({
  member,
  onRemove,
}: {
  member: Member;
  onRemove: (id: string) => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  return (
    <div className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2.5">
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500/10">
        <Users className="h-3 w-3 text-blue-400" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-xs text-white/80">{member.discordId}</p>
        {member.label && (
          <p className="truncate text-[11px] text-white/35">{member.label}</p>
        )}
      </div>
      <p className="shrink-0 text-[11px] text-white/25">
        {relativeTime(member.addedAt)}
      </p>
      <button
        onClick={async () => {
          setPending(true);
          await onRemove(member.id);
          setPending(false);
        }}
        disabled={pending}
        className="shrink-0 rounded p-0.5 text-white/20 transition-colors hover:text-red-400 disabled:opacity-40"
      >
        {pending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}

function EnterpriseCard({
  enterprise,
  onDelete,
}: {
  enterprise: Enterprise;
  onDelete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [discordId, setDiscordId] = useState("");
  const [memberLabel, setMemberLabel] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadMembers() {
    setMembersLoading(true);
    try {
      const res = await fetch(`/api/admin/enterprise/${enterprise.id}/members`);
      if (res.ok) setMembers(await res.json());
    } finally {
      setMembersLoading(false);
    }
  }

  function handleExpand() {
    setExpanded((e) => !e);
    if (!expanded && members.length === 0) loadMembers();
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    setAddError(null);
    if (!/^\d{17,20}$/.test(discordId.trim())) {
      setAddError("Valid Discord ID required.");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch(
        `/api/admin/enterprise/${enterprise.id}/members`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            discordId: discordId.trim(),
            label: memberLabel.trim() || null,
          }),
        },
      );
      if (!res.ok) {
        const json = await res.json();
        setAddError(json.error ?? "Failed.");
        return;
      }
      setDiscordId("");
      setMemberLabel("");
      await loadMembers();
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveMember(memberId: string) {
    await fetch(`/api/admin/enterprise/${enterprise.id}/members`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId }),
    });
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  }

  async function handleDelete() {
    if (
      !confirm(
        `Delete enterprise "${enterprise.name}"? This removes all members.`,
      )
    )
      return;
    setDeleting(true);
    await fetch(`/api/admin/enterprise/${enterprise.id}`, { method: "DELETE" });
    onDelete(enterprise.id);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02]">
      {/* Header row */}
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10">
          <Building2 className="h-4 w-4 text-blue-400" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-white">{enterprise.name}</p>
          <div className="mt-0.5 flex items-center gap-2">
            {enterprise.ownerImage ? (
              <Image
                src={enterprise.ownerImage}
                alt=""
                width={14}
                height={14}
                className="h-3.5 w-3.5 rounded-full"
              />
            ) : null}
            <p className="text-xs text-white/35">
              {enterprise.ownerName ?? enterprise.ownerId}
            </p>
            <span className="text-white/15">·</span>
            <span className="text-xs text-white/25">
              {enterprise.memberCount} member
              {enterprise.memberCount !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={handleExpand}
            className="flex items-center gap-1 rounded-lg border border-white/[0.08] px-2.5 py-1.5 text-xs text-white/40 transition-colors hover:bg-white/[0.04] hover:text-white/70"
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            {expanded ? "Collapse" : "Manage"}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg border border-red-500/20 p-1.5 text-red-400/50 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
            title="Delete enterprise"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded members panel */}
      {expanded && (
        <div className="border-t border-white/[0.06] px-4 py-4 space-y-3">
          {/* Add member form */}
          <form onSubmit={handleAddMember} className="flex gap-2">
            <input
              value={discordId}
              onChange={(e) => setDiscordId(e.target.value.replace(/\D/g, ""))}
              placeholder="Discord ID"
              maxLength={20}
              inputMode="numeric"
              className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white placeholder-white/20 outline-none focus:border-white/20"
            />
            <input
              value={memberLabel}
              onChange={(e) => setMemberLabel(e.target.value)}
              placeholder="Label (optional)"
              className="w-28 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white placeholder-white/20 outline-none focus:border-white/20"
            />
            <button
              type="submit"
              disabled={adding || discordId.length < 17}
              className="flex items-center gap-1 rounded-lg bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-400 transition-colors hover:bg-blue-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {adding ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Plus className="h-3 w-3" />
              )}
              Add
            </button>
          </form>
          {addError && <p className="text-xs text-red-400">{addError}</p>}

          {/* Members list */}
          {membersLoading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-4 w-4 animate-spin text-white/20" />
            </div>
          ) : members.length === 0 ? (
            <p className="py-4 text-center text-xs text-white/25">
              No members yet.
            </p>
          ) : (
            <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10">
              {members.map((m) => (
                <MemberRow
                  key={m.id}
                  member={m}
                  onRemove={handleRemoveMember}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function EnterpriseManager() {
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/admin/enterprise")
      .then((r) => r.json())
      .then((data) => setEnterprises(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    if (!name.trim()) {
      setCreateError("Name required.");
      return;
    }
    if (!ownerId.trim()) {
      setCreateError("Owner user ID required.");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/admin/enterprise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), ownerId: ownerId.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCreateError(json.error ?? "Failed.");
        return;
      }
      const fresh = await fetch("/api/admin/enterprise").then((r) => r.json());
      setEnterprises(Array.isArray(fresh) ? fresh : []);
      setName("");
      setOwnerId("");
      setShowCreate(false);
    } finally {
      setCreating(false);
    }
  }

  const filtered = enterprises.filter(
    (e) =>
      e.name.toLowerCase().includes(query.toLowerCase()) ||
      (e.ownerName ?? "").toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/20" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search enterprises…"
            className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-9 pr-3 text-sm text-white placeholder-white/20 outline-none focus:border-white/20"
          />
        </div>
        <button
          onClick={() => setShowCreate((s) => !s)}
          className="flex items-center gap-1.5 rounded-lg border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/20"
        >
          <Plus className="h-3.5 w-3.5" />
          New
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-blue-500/15 bg-blue-500/[0.04] p-5 space-y-3"
        >
          <p className="text-sm font-semibold text-white">Create Enterprise</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enterprise name"
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-white/20"
            />
            <input
              value={ownerId}
              onChange={(e) => setOwnerId(e.target.value.trim())}
              placeholder="Owner user ID or Discord ID"
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-xs text-white placeholder-white/20 outline-none focus:border-white/20"
            />
          </div>
          {createError && <p className="text-xs text-red-400">{createError}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={creating}
              className="flex items-center gap-1.5 rounded-lg bg-blue-500/20 px-4 py-2 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/30 disabled:opacity-40"
            >
              {creating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg px-4 py-2 text-sm text-white/40 transition-colors hover:text-white/70"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-5 w-5 animate-spin text-white/20" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] py-16 text-center">
          <Building2 className="h-7 w-7 text-white/10" />
          <p className="text-sm text-white/25">
            {enterprises.length === 0 ? "No enterprises yet." : "No results."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((e) => (
            <EnterpriseCard
              key={e.id}
              enterprise={e}
              onDelete={(id) =>
                setEnterprises((prev) => prev.filter((x) => x.id !== id))
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
