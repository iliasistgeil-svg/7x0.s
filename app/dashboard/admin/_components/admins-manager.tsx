"use client";

import { useEffect, useState } from "react";
import { Trash2, Plus, Loader2, ShieldCheck, UserSearch, Pencil, Check, X } from "lucide-react";
import Image from "next/image";

const ALL_TABS = [
  { id: "changelogs", label: "Changelogs" },
  { id: "announce", label: "Announce" },
  { id: "users", label: "Users" },
  { id: "whitelist", label: "Whitelist" },
  { id: "enterprise", label: "Enterprise" },
  { id: "analytics", label: "Analytics" },
  { id: "chat", label: "Admin Chat" },
] as const;

type TabId = (typeof ALL_TABS)[number]["id"];

type AdminEntry = {
  id: string;
  userId: string;
  name: string | null;
  image: string | null;
  permissions: TabId[];
  addedAt: string;
};

type User = { id: string; name: string | null; image: string | null };

export default function AdminsManager() {
  const [admins, setAdmins] = useState<AdminEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Add form
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [perms, setPerms] = useState<TabId[]>([]);
  const [saving, setSaving] = useState(false);

  // Edit state: userId → draft permissions
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPerms, setEditPerms] = useState<TabId[]>([]);
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => { loadAdmins(); }, []);

  async function loadAdmins() {
    setLoading(true);
    const r = await fetch("/api/admin/admins");
    setAdmins(r.ok ? await r.json() : []);
    setLoading(false);
  }

  async function loadUsers() {
    if (allUsers.length) return;
    const r = await fetch("/api/admin/users");
    if (r.ok) setAllUsers(await r.json());
  }

  function togglePerm(tab: TabId, set: TabId[], setter: (v: TabId[]) => void) {
    setter(set.includes(tab) ? set.filter((x) => x !== tab) : [...set, tab]);
  }

  async function handleAdd() {
    if (!selectedUser || perms.length === 0) return;
    setSaving(true);
    await fetch("/api/admin/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: selectedUser.id, permissions: perms }),
    });
    setSaving(false);
    setShowAdd(false);
    setSelectedUser(null);
    setPerms([]);
    setSearch("");
    loadAdmins();
  }

  async function handleRemove(userId: string) {
    if (!confirm("Remove this admin?")) return;
    await fetch(`/api/admin/admins/${userId}`, { method: "DELETE" });
    loadAdmins();
  }

  function startEdit(admin: AdminEntry) {
    setEditingId(admin.userId);
    setEditPerms([...admin.permissions]);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditPerms([]);
  }

  async function saveEdit(userId: string) {
    setEditSaving(true);
    await fetch(`/api/admin/admins/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ permissions: editPerms }),
    });
    setEditSaving(false);
    setEditingId(null);
    loadAdmins();
  }

  const filtered = allUsers.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) &&
      !admins.some((a) => a.userId === u.id),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/40">
          Grant users limited admin access with specific tab permissions.
        </p>
        <button
          onClick={() => { setShowAdd((v) => !v); loadUsers(); }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          Add Admin
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.04] p-5 space-y-4">
          <p className="text-sm font-semibold text-white">New Sub-Admin</p>

          <div className="relative">
            <UserSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user by name…"
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] py-2 pl-9 pr-3 text-sm text-white placeholder:text-white/20 focus:border-blue-500/50 focus:outline-none"
            />
          </div>

          {search && (
            <div className="max-h-40 overflow-y-auto rounded-lg border border-white/[0.06] bg-black/30 divide-y divide-white/[0.04]">
              {filtered.length === 0 ? (
                <p className="px-4 py-3 text-sm text-white/30">No users found</p>
              ) : (
                filtered.slice(0, 8).map((u) => (
                  <button
                    key={u.id}
                    onClick={() => { setSelectedUser(u); setSearch(""); }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-white/[0.04]"
                  >
                    {u.image ? (
                      <Image src={u.image} alt="" width={24} height={24} className="h-6 w-6 rounded-full" />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-400">
                        {u.name?.[0]?.toUpperCase() ?? "?"}
                      </div>
                    )}
                    <span className="text-white">{u.name ?? "Unknown"}</span>
                  </button>
                ))
              )}
            </div>
          )}

          {selectedUser && (
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <ShieldCheck className="h-4 w-4 text-blue-400" />
              <span className="text-sm text-white">{selectedUser.name}</span>
              <button onClick={() => setSelectedUser(null)} className="ml-auto text-white/30 hover:text-white">×</button>
            </div>
          )}

          <PermissionGrid perms={perms} onChange={(tab) => togglePerm(tab, perms, setPerms)} />

          <div className="flex gap-2 pt-1">
            <button onClick={() => setShowAdd(false)} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/50 hover:text-white transition">
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={!selectedUser || perms.length === 0 || saving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-40"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Admin
            </button>
          </div>
        </div>
      )}

      {/* Admins list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-white/20" />
        </div>
      ) : admins.length === 0 ? (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] py-12 text-center">
          <ShieldCheck className="mx-auto mb-3 h-8 w-8 text-white/10" />
          <p className="text-sm text-white/30">No sub-admins yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {admins.map((admin) => {
            const isEditing = editingId === admin.userId;
            return (
              <div key={admin.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4">
                <div className="flex items-center gap-4">
                  {admin.image ? (
                    <Image src={admin.image} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-full border border-white/10" />
                  ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-sm font-bold text-blue-400">
                      {admin.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white">{admin.name ?? "Unknown"}</p>
                    {!isEditing && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {admin.permissions.map((p) => (
                          <span key={p} className="rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                            {ALL_TABS.find((t) => t.id === p)?.label ?? p}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => saveEdit(admin.userId)}
                          disabled={editSaving || editPerms.length === 0}
                          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-500 disabled:opacity-40"
                        >
                          {editSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                          Save
                        </button>
                        <button onClick={cancelEdit} className="rounded-lg p-2 text-white/30 hover:text-white transition">
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(admin)}
                          className="rounded-lg p-2 text-white/20 hover:bg-white/[0.06] hover:text-white/60 transition"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleRemove(admin.userId)}
                          className="rounded-lg p-2 text-white/20 hover:bg-red-500/10 hover:text-red-400 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-4 pt-4 border-t border-white/[0.06]">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/30">Edit Permissions</p>
                    <PermissionGrid perms={editPerms} onChange={(tab) => togglePerm(tab, editPerms, setEditPerms)} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PermissionGrid({ perms, onChange }: { perms: TabId[]; onChange: (tab: TabId) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {ALL_TABS.map((tab) => (
        <label
          key={tab.id}
          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
            perms.includes(tab.id)
              ? "border-blue-500/40 bg-blue-500/10 text-blue-300"
              : "border-white/[0.07] bg-white/[0.02] text-white/50 hover:border-white/20"
          }`}
        >
          <input type="checkbox" className="hidden" checked={perms.includes(tab.id)} onChange={() => onChange(tab.id)} />
          <div className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${perms.includes(tab.id) ? "border-blue-400 bg-blue-500 text-white" : "border-white/20"}`}>
            {perms.includes(tab.id) && "✓"}
          </div>
          {tab.label}
        </label>
      ))}
    </div>
  );
}
