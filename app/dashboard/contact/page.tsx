"use client";

import { MessageSquare, Mail, ExternalLink } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { ui } from "@/lib/i18n";

export default function ContactPage() {
  const { lang } = useLanguage();
  const t = ui[lang].contact;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">

      {/* Header */}
      <div className="mb-12 text-center">
        <div className="mb-4 flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04]">
            <Mail className="h-5 w-5 text-white/50" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-white">{t.title}</h1>
        <p className="mt-2 text-sm text-white/40">{t.subtitle}</p>
      </div>

      {/* Discord card */}
      <div className="space-y-3">
        <a
          href="https://discord.gg/jsEB4BVa4"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/[0.06] p-5 transition-all duration-200 hover:border-white/[0.12] group-hover:shadow-[0_0_24px_rgba(99,102,241,0.12)]"
        >
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]">
            <MessageSquare className="h-5 w-5 text-indigo-400" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-white">{t.discordTitle}</p>
              <span className="flex items-center gap-1 text-xs font-medium text-indigo-400 opacity-70 group-hover:opacity-100 transition-opacity">
                {t.discordCta}
                <ExternalLink className="h-3 w-3" />
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-white/40">{t.discordDesc}</p>
          </div>
        </a>
      </div>

      {/* Footer note */}
      <p className="mt-10 text-center text-xs text-white/20">{t.avgResponse}</p>
    </div>
  );
}
