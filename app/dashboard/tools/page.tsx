"use client";

import {
  Wrench,
  ExternalLink,
  Cpu,
  Search,
  FileSearch,
  Activity,
  ShieldCheck,
  HardDrive,
  ScanLine,
  Terminal,
} from "lucide-react";

interface Tool {
  name: string;
  category: string;
  description: string;
  use: string;
  url?: string;
  accent: string;
  icon: React.ReactNode;
}

const TOOLS: Tool[] = [
  {
    name: "System Informer",
    category: "Memory",
    description: "Advanced process and memory inspector. Scan process memory for strings, view loaded modules, and detect injected DLLs.",
    use: "Primary tool for memory string scanning — svchost, lsass, FiveM_GTAProcess hits.",
    url: "https://github.com/winsiderss/systeminformer/releases",
    accent: "#3b82f6",
    icon: <Cpu className="h-5 w-5" />,
  },
  {
    name: "Everything",
    category: "File Search",
    description: "Instant file and folder search across all NTFS drives by name, size, date, or hash.",
    use: "Find loader executables, prefetch files, RAR temps, and DLL drops instantly by filename or size.",
    url: "https://www.voidtools.com/downloads/",
    accent: "#06b6d4",
    icon: <Search className="h-5 w-5" />,
  },
  {
    name: "JournalTrace",
    category: "Forensics",
    description: "USN (Update Sequence Number) Journal parser. Shows file create, rename, and delete events with timestamps.",
    use: "Catch loader renames (e.g. updated.exe → microsoftword.exe), temp RAR extract paths, and DLL drops.",
    accent: "#f59e0b",
    icon: <HardDrive className="h-5 w-5" />,
  },
  {
    name: "BAM Parser",
    category: "Forensics",
    description: "Background Activity Monitor parser. Reads Windows BAM/DAM registry keys to find recently executed binaries.",
    use: "Confirm loader execution — shows full path, timestamp, and signing status (F3/F7 rules for unsigned).",
    accent: "#f97316",
    icon: <Activity className="h-5 w-5" />,
  },
  {
    name: "WinPrefetchView",
    category: "Forensics",
    description: "Reads Windows Prefetch (.pf) files and shows execution history, run count, and file references.",
    use: "Verify loader execution — TEAMS.EXE, LOADER.EXE, BANG KEYBOARDTWEAK.EXE prefetch entries.",
    accent: "#8b5cf6",
    icon: <FileSearch className="h-5 w-5" />,
  },
  {
    name: "LastActivityView",
    category: "Forensics",
    description: "Aggregates execution events from multiple Windows sources: prefetch, UserAssist, BAM, MUICache, and more.",
    use: "Quick overview of all recently executed files — useful for spotting unknown loaders at a glance.",
    accent: "#ec4899",
    icon: <ScanLine className="h-5 w-5" />,
  },
  {
    name: "VirusTotal",
    category: "Static Analysis",
    description: "Online multi-engine antivirus scanner. Upload files or submit hashes for detection across 70+ AV engines.",
    use: "Confirm cheat loader identity — VMProtect tags, family names (Whisperer, Tedy), vendor detections.",
    url: "https://www.virustotal.com/",
    accent: "#10b981",
    icon: <ShieldCheck className="h-5 w-5" />,
  },
  {
    name: "PEStudio",
    category: "Static Analysis",
    description: "Static PE file analyzer. Shows imports, strings, entropy, version info, and blacklisted indicators.",
    use: "Verify file size, check embedded strings (API URLs, VMProtect SDK), and inspect PE overlay for hidden data.",
    url: "https://www.winitor.com/download",
    accent: "#a78bfa",
    icon: <Terminal className="h-5 w-5" />,
  },
  {
    name: "Process Monitor",
    category: "Live Monitoring",
    description: "Sysinternals real-time process, file, registry, and network activity monitor.",
    use: "Capture loader behavior live — file drops, registry writes, network calls, and child process spawns.",
    url: "https://learn.microsoft.com/en-us/sysinternals/downloads/procmon",
    accent: "#ef4444",
    icon: <Activity className="h-5 w-5" />,
  },
];

const CATEGORIES = [...new Set(TOOLS.map((t) => t.category))];

export default function ToolsPage() {
  return (
    <div className="flex flex-col gap-8 px-6 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10">
          <Wrench className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Tools</h1>
          <p className="text-xs text-white/40">{TOOLS.length} tools for FiveM PC checks</p>
        </div>
      </div>

      {/* Sections per category */}
      {CATEGORIES.map((cat) => (
        <div key={cat}>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-white/30">
            {cat}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TOOLS.filter((t) => t.category === cat).map((tool) => (
              <div
                key={tool.name}
                className="relative flex flex-col gap-3 rounded-xl border bg-white/[0.02] p-4 overflow-hidden"
                style={{ borderColor: `${tool.accent}20` }}
              >
                <div
                  className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl opacity-15"
                  style={{ background: tool.accent }}
                />

                <div className="flex items-start justify-between gap-2">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                    style={{
                      borderColor: `${tool.accent}30`,
                      background: `${tool.accent}15`,
                      color: tool.accent,
                    }}
                  >
                    {tool.icon}
                  </div>
                  <span
                    className="rounded-full border px-2 py-0.5 text-[10px] font-medium"
                    style={{ borderColor: `${tool.accent}25`, color: `${tool.accent}bb` }}
                  >
                    {tool.category}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-semibold text-white">{tool.name}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-white/45">
                    {tool.description}
                  </p>
                </div>

                <div className="rounded-lg border border-white/[0.05] bg-white/[0.03] px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-white/25 mb-1">
                    Used for
                  </p>
                  <p className="text-[11px] leading-relaxed text-white/55">{tool.use}</p>
                </div>

                {tool.url && (
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto flex items-center gap-1.5 text-[11px] font-medium hover:opacity-100 opacity-60 transition-opacity"
                    style={{ color: tool.accent }}
                  >
                    Download / Open <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
