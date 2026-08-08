"use client";

import { useState } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";

type Props = {
  name: string;
  image: string | null;
  discordId: string;
};

export default function ProfileSection({ name, image, discordId }: Props) {
  const [displayName, setDisplayName] = useState(name);
  const [avatarUrl, setAvatarUrl] = useState(image ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const preview = avatarUrl || image;

  async function handleSave() {
    setSaving(true);
    setError("");
    const { error } = await authClient.updateUser({
      name: displayName.trim() || name,
      image: avatarUrl.trim() || null,
    });
    setSaving(false);
    if (error) {
      setError(error.message ?? "Failed to save.");
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  }

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
      <h2 className="mb-5 font-semibold text-white">Profile</h2>

      <div className="flex items-start gap-5">
        {preview ? (
          <Image
            src={preview}
            alt={displayName || "Avatar"}
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-white/10"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-2xl font-bold text-blue-400 ring-2 ring-white/10">
            {(displayName || name)[0]?.toUpperCase() ?? "?"}
          </div>
        )}

        <div className="flex-1 space-y-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/50">
              Avatar URL
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.png"
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-blue-500/60 focus:ring-0 transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <label className="block text-xs font-medium text-white/50">
          Display Name
        </label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-blue-500/60 transition-colors"
        />
      </div>

      <div className="mt-4 space-y-1.5">
        <label className="block text-xs font-medium text-white/50">Email</label>
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
          <span className="text-sm text-white/40 font-mono">
            {discordId}@discord.invalid
          </span>
          <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-xs text-white/30">
            Discord
          </span>
        </div>
        <p className="text-xs text-white/25">
          Your email is managed by Discord and cannot be changed here.
        </p>
      </div>

      <div className="mt-4 space-y-1.5">
        <label className="block text-xs font-medium text-white/50">
          Discord ID
        </label>
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
          <span className="text-sm text-white/60 font-mono">{discordId}</span>
          <span className="ml-auto rounded-full bg-[#5865F2]/20 px-2 py-0.5 text-xs text-[#7289da]">
            Connected
          </span>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <button
        onClick={handleSave}
        disabled={saving || saved}
        className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Saving…" : saved ? "Saved!" : "Save changes"}
      </button>
    </section>
  );
}
