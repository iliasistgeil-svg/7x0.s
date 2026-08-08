"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2, Plus, X, Check } from "lucide-react";
import type { Changelog } from "@/lib/changelogs";
import {
  createChangelogAction,
  updateChangelogAction,
  deleteChangelogAction,
} from "../actions";

const inputCls =
  "w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-colors";

const btnPrimary =
  "inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-50";

const btnGhost =
  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors hover:bg-white/5";

type EditState = {
  id: string;
  version: string;
  title: string;
  content: string;
  date: string;
} | null;

export default function ChangelogManager({
  changelogs,
}: {
  changelogs: Changelog[];
}) {
  const [editState, setEditState] = useState<EditState>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleCreate(formData: FormData) {
    startTransition(async () => {
      await createChangelogAction(formData);
      setShowAdd(false);
    });
  }

  function handleUpdate(formData: FormData) {
    startTransition(async () => {
      await updateChangelogAction(formData);
      setEditState(null);
    });
  }

  function handleDelete(id: string) {
    const fd = new FormData();
    fd.set("id", id);
    startTransition(() => deleteChangelogAction(fd));
  }

  return (
    <div className="space-y-6">
      {/* Add new */}
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Changelogs</h2>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className={`${btnPrimary} py-1.5 text-xs`}
          >
            {showAdd ? (
              <X className="h-3.5 w-3.5" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {showAdd ? "Cancel" : "New Entry"}
          </button>
        </div>

        {showAdd && (
          <form
            action={handleCreate}
            className="mt-5 space-y-3 border-t border-white/10 pt-5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-white/40">
                  Version
                </label>
                <input
                  name="version"
                  className={inputCls}
                  placeholder="v1.0.0"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-white/40">
                  Title
                </label>
                <input
                  name="title"
                  className={inputCls}
                  placeholder="What changed?"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-white/40">
                Content
              </label>
              <textarea
                name="content"
                rows={4}
                className={`${inputCls} resize-none`}
                placeholder="Describe the changes..."
                required
              />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={isPending} className={btnPrimary}>
                <Check className="h-4 w-4" />
                {isPending ? "Saving…" : "Publish"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* List */}
      {changelogs.length === 0 ? (
        <p className="text-center text-sm text-white/30 py-10">
          No changelogs yet.
        </p>
      ) : (
        <div className="space-y-3">
          {changelogs.map((log) =>
            editState?.id === log.id ? (
              /* Edit form */
              <form
                key={log.id}
                action={handleUpdate}
                className="rounded-xl border border-blue-500/30 bg-white/[0.03] p-5 space-y-3"
              >
                <input type="hidden" name="id" value={log.id} />
                <input type="hidden" name="date" value={log.date} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-white/40">
                      Version
                    </label>
                    <input
                      name="version"
                      defaultValue={editState.version}
                      className={inputCls}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-white/40">
                      Title
                    </label>
                    <input
                      name="title"
                      defaultValue={editState.title}
                      className={inputCls}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-white/40">
                    Content
                  </label>
                  <textarea
                    name="content"
                    rows={4}
                    defaultValue={editState.content}
                    className={`${inputCls} resize-none`}
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditState(null)}
                    className={`${btnGhost} text-white/50`}
                  >
                    <X className="h-3.5 w-3.5" /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className={btnPrimary}
                  >
                    <Check className="h-4 w-4" />
                    {isPending ? "Saving…" : "Save"}
                  </button>
                </div>
              </form>
            ) : (
              /* Display row */
              <div
                key={log.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-blue-500/15 px-2 py-0.5 font-mono text-xs font-medium text-blue-400">
                      {log.version}
                    </span>
                    <span className="text-xs text-white/30">{log.date}</span>
                  </div>
                  <p className="mt-1.5 truncate font-medium text-white">
                    {log.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-white/40">
                    {log.content}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() =>
                      setEditState({
                        id: log.id,
                        version: log.version,
                        title: log.title,
                        content: log.content,
                        date: log.date,
                      })
                    }
                    className={`${btnGhost} text-white/40 hover:text-white`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(log.id)}
                    disabled={isPending}
                    className={`${btnGhost} text-white/40 hover:text-red-400`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
