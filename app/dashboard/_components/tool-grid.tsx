"use client";

import { useState } from "react";
import {
  MessageSquare,
  BookOpen,
  FileSearch,
  Zap,
  Trophy,
  Binary,
  Wrench,
  ScrollText,
  LucideIcon,
} from "lucide-react";

const tools: {
  href: string;
  label: string;
  desc: string;
  Icon: LucideIcon;
  color: string;
}[] = [
  { href: "/dashboard/ai-chat",       label: "AI Chat",       desc: "FiveM detection assistant", Icon: MessageSquare, color: "#3b82f6" },
  { href: "/dashboard/how-to",        label: "How To",        desc: "Detection guides",           Icon: BookOpen,      color: "#6366f1" },
  { href: "/dashboard/file-analysis", label: "File Analysis", desc: "PE headers & entropy",       Icon: FileSearch,    color: "#a855f7" },
  { href: "/dashboard/quiz",          label: "PC Check Quiz", desc: "Test your knowledge",        Icon: Zap,           color: "#eab308" },
  { href: "/dashboard/leaderboard",   label: "Leaderboard",   desc: "Top quiz players",           Icon: Trophy,        color: "#f59e0b" },
  { href: "/dashboard/strings",       label: "Strings",       desc: "String extraction",          Icon: Binary,        color: "#06b6d4" },
  { href: "/dashboard/tools",         label: "Tools",         desc: "Utility tools",              Icon: Wrench,        color: "#f97316" },
  { href: "/dashboard/changelogs",    label: "Changelogs",    desc: "Latest updates",             Icon: ScrollText,    color: "#94a3b8" },
];

function ToolCard({
  href,
  label,
  desc,
  Icon,
  color,
}: (typeof tools)[number]) {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex flex-col gap-4 overflow-hidden rounded-2xl p-5 cursor-pointer"
      style={{
        border: `1px solid ${color}${hovered ? "40" : "1a"}`,
        background: hovered ? `${color}0e` : `${color}05`,
        boxShadow: hovered ? `0 0 28px ${color}25` : "none",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {/* Ambient glow blob */}
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl"
        style={{
          background: color,
          opacity: hovered ? 0.12 : 0.04,
          transition: "opacity 0.25s ease",
        }}
      />

      {/* Icon */}
      <div
        className="relative z-10"
        style={{
          transform: hovered ? "scale(1.1)" : "scale(1)",
          transition: "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <Icon
          style={{
            width: 20,
            height: 20,
            color: color,
            filter: hovered ? `drop-shadow(0 0 6px ${color}90)` : "none",
            transition: "filter 0.25s ease",
          }}
        />
      </div>

      {/* Text */}
      <div className="relative z-10">
        <p
          className="text-sm font-bold leading-tight"
          style={{
            color: hovered ? "#fff" : "rgba(255,255,255,0.85)",
            transition: "color 0.2s ease",
          }}
        >
          {label}
        </p>
        <p
          className="mt-0.5 text-xs leading-tight"
          style={{
            color: hovered ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.35)",
            transition: "color 0.2s ease",
          }}
        >
          {desc}
        </p>
      </div>
    </a>
  );
}

export default function ToolGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tools.map((tool) => (
        <ToolCard key={tool.href} {...tool} />
      ))}
    </div>
  );
}
