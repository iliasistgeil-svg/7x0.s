"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Terminal,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Send,
  Trash2,
  AlertTriangle,
  Eye,
  FileSearch,
  ShieldAlert,
  Hash,
  List,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

// ── Guide preview images ──────────────────────────────────────────────────────

const GUIDE_IMAGES: Record<string, string> = {
  hx:       "/assets/HXFiveMSoftware.png",
  susano:   "/assets/SusanoFiveMSoftware.png",
  ambani:   "/assets/AmbaniFiveMSoftware.png",
  kazo:     "/assets/KazoFiveMSoftware.png",
  keyser:   "/assets/KeyserFiveMSoftware.png",
  seryx:    "/assets/SeryxFiveMSoftware.png",
  "tz-tzx": "/assets/TZFiveMSoftware.png",
};

// ── Shared guide metadata (mirrors how-to/page.tsx) ───────────────────────────

const GUIDE_META: Record<
  string,
  { title: string; label: string; description: string; accent: string; bg: string }
> = {
  hx: {
    title: "HX",
    label: "HX CHEATS",
    description: "Detection tips and insights for identifying HX usage during FiveM PC checks.",
    accent: "#3b82f6",
    bg: "from-[#0a0f1a] to-[#060d18]",
  },
  susano: {
    title: "Susano",
    label: "SUSANO",
    description: "Susano detection signatures and player check guide.",
    accent: "#8b5cf6",
    bg: "from-[#0f0a1a] to-[#09060f]",
  },
  ambani: {
    title: "Ambani",
    label: "AMBANI",
    description: "How Ambani works and PC checker identification.",
    accent: "#10b981",
    bg: "from-[#0a1a0f] to-[#06100a]",
  },
  kazo: {
    title: "KaZo",
    label: "KAZO",
    description: "KaZo detection — Teams.exe disguise (846 KB), VMProtect Whisperer family, TEAMS.EXE prefetch + AppData LNK shortcut.",
    accent: "#f59e0b",
    bg: "from-[#1a140a] to-[#100d06]",
  },
  keyser: {
    title: "Keyser",
    label: "KEYSER",
    description: "Keyser detection — loader.exe hashes, api.keyser-dashboard.com memory hits, keyser_dmp RAR drop, DLL artifacts.",
    accent: "#ef4444",
    bg: "from-[#1a0a0a] to-[#100606]",
  },
  "tz-tzx": {
    title: "TZ / TZX",
    label: "TZ TZX",
    description: "TZ and TZX variants, behavior patterns and detection.",
    accent: "#06b6d4",
    bg: "from-[#0a171a] to-[#060f10]",
  },
  seryx: {
    title: "Seryx",
    label: "SERYX",
    description: "Seryx architecture and detection methodology.",
    accent: "#ec4899",
    bg: "from-[#1a0a12] to-[#10060b]",
  },
  "color-trigger-bots": {
    title: "Color & Trigger Bots",
    label: "TRIGGERBOT",
    description: "Identifying color aim assistance and trigger bot behavior.",
    accent: "#84cc16",
    bg: "from-[#0f1a0a] to-[#0a1006]",
  },
  bypasses: {
    title: "General Bypasses",
    label: "BYPASSES",
    description: "Common bypass techniques during FiveM PC checks.",
    accent: "#f97316",
    bg: "from-[#1a110a] to-[#100b06]",
  },
  "skript-gg": {
    title: "Skript.gg",
    label: "SKRIPT.GG",
    description: "Skript.gg detection — TeamSpeak loader disguise and memory string indicators.",
    accent: "#a78bfa",
    bg: "from-[#120a1a] to-[#0b0610]",
  },
  macho: {
    title: "MachoCheats",
    label: "MACHO",
    description: "MachoCheats detection via API strings, lsass memory hits, and RAR temp artifacts.",
    accent: "#fb923c",
    bg: "from-[#1a0e0a] to-[#100806]",
  },
  unicord: {
    title: "Unicord",
    label: "UNICORD",
    description: "Unicord/Unicore detection — build.exe loader, vps.ovh.net DNS hits, Unicore Software Inc. lsass string, inpoutx64.sys kernel driver.",
    accent: "#6366f1",
    bg: "from-[#0a0b1a] to-[#060710]",
  },
  redengine: {
    title: "RedEngine",
    label: "REDENGINE",
    description: "RedEngine detection — Chaga.exe loader, falcon.redengine.eu DNS hits, Windows Defender Trojan:Win64/ZusyIrfn.",
    accent: "#dc2626",
    bg: "from-[#1a0808] to-[#100505]",
  },
  gosth: {
    title: "Gosth",
    label: "GOSTH",
    description: "Gosth detection — launcher.exe from cdn.gosth.ltd, DiagTrack detection method, prefetch and .tmp GUID artifacts.",
    accent: "#64748b",
    bg: "from-[#0d0f12] to-[#080a0c]",
  },
  "mr-cheat": {
    title: "Mr.Cheat",
    label: "MR.CHEAT",
    description: "Mr.Cheat (mrcheat.cc) detection — Loader.exe VMProtect bundle, api2.mrcheat-api.ir DNS, OpenSSL + VMProtectSDK64.dll artifacts.",
    accent: "#e11d48",
    bg: "from-[#1a0810] to-[#10050a]",
  },
  "bang-service": {
    title: "Bang Service",
    label: "BANG SERVICE",
    description: "Bang Service TriggerBot detection — Bang Keyboardtweak.exe disguise, 26 MB PE overlay, DPS timestamp, prefetch artifact.",
    accent: "#f59e0b",
    bg: "from-[#1a1200] to-[#100d00]",
  },
  flyside: {
    title: "Flyside",
    label: "FLYSIDE",
    description: "Flyside detection — cmd.exe disguise (16 MB), Tedy trojan family, HWID console loader, BAM/DAM execution path, USN rename.",
    accent: "#22d3ee",
    bg: "from-[#021a1a] to-[#011010]",
  },
};

function ScreenshotCard({ src, caption }: { src: string; caption: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="rounded-lg overflow-hidden border border-white/[0.06]">
      {failed ? (
        <div className="flex flex-col items-center justify-center gap-2 h-32 bg-white/[0.02] text-white/20">
          <ImageIcon className="h-6 w-6" />
          <span className="text-[11px]">Screenshot pending</span>
        </div>
      ) : (
        <img
          src={src}
          alt={caption}
          className="w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      <p className="px-3 py-2 text-[11px] text-white/40 bg-white/[0.02]">{caption}</p>
    </div>
  );
}

// ── Guide content ─────────────────────────────────────────────────────────────

interface Section {
  icon: React.ReactNode;
  title: string;
  content: string[];
}

interface GuideContent {
  overview: string;
  sections: Section[];
  indicators: string[];
  screenshots?: { src: string; caption: string }[];
  notes?: string;
}

const GUIDE_CONTENT: Record<string, GuideContent> = {
  hx: {
    overview:
      "HX is a paid FiveM cheat sold at hxsoftwares.com. The loader is named updated.exe and gets renamed to microsoftword.exe as a disguise. Memory hits for api.hxsoftwares.com appear across all three main processes: 20 in svchost.exe (DNS), 16 in lsass.exe, and 314 in FiveM_GTAProcess.exe — the highest FiveM process hit count of any confirmed cheat. The FiveM process also exposes the API URL: https://api.hxsoftwares.com/smoothie.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes — updated.exe",
        content: [
          "File: updated.exe — Size: 8,291,840 bytes (7.9 MB)",
          "SHA-256: b421fab6652baa707329981f268a0e2c1c2e16550c113aa87d8227a848ee9d64",
          "SHA-1: a8c34a1c4974478225a4370f51ea975fd30ab4ec",
          "SHA-512: caed84a60b47807ffcdf980c565b590d37702804c46713e51bcbc73059636ab30ed492587435b36a5f81cc775ca891777e00c3410617d5fa827d9910b8343f79",
          "MD5: 5a5ccb8dd06e456a377f22b48c0298f7",
          "DPS: !!updated.exe!2025/04/07:16:07:09!0! | PcaSVC: 0xf93000",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — svchost.exe (DNS)",
        content: [
          "Scan svchost.exe for 'api.hxsoftwares.com' — confirmed: 20 results (38 chars each).",
          "All 20 hits cluster across base addresses 0x256ea684000 and 0x256ea6cc000.",
          "This confirms DNS resolution of the HX API endpoint during the active session.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — lsass.exe",
        content: [
          "Scan lsass.exe for 'hxsoftwares.com' — confirmed: 16 results across base addresses 0x1d33ae52000, 0x1d33ae71000, 0x1d33b625000, 0x1d33b78e000, 0x1d33be13000, 0x1d33be5a000, 0x1d33bea9000.",
          "Hit variants: hxsoftwares.com0Y0 (18 chars), hxsoftwares.com (15 chars), *.hxsoftwares.com0 (18 chars), api.hxsoftwares.com (38 chars).",
          "The '0Y0' and '*.domain0' patterns are certificate/TLS encoding artifacts — definitive indicators.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — FiveM_GTAProcess.exe",
        content: [
          "Scan FiveM_GTAProcess.exe for 'hxsoftwares.com' — confirmed: 314 results.",
          "Includes full API URL: https://api.hxsoftwares.com/smoothie (36 chars) — the cheat's live endpoint.",
          "Also: 'Connection #0 to host api.hxsoftwa...' (53 chars) — libcurl connection string confirming active HTTPS request.",
          "314 hits in the FiveM game process is the highest confirmed hit count for any known cheat.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Rename Artifact — microsoftword.exe",
        content: [
          "USN Journal shows updated.exe renamed to microsoftword.exe on 07.05.2025 at 13:31:17.",
          "Journal entries: 'Rename: new name' → 'Rename: new name | Close' → 'Rename: old name' at 13:31:32.",
          "The rename disguises the loader as a Microsoft Word process to evade process list checks.",
          "Search JournalTrace for 'microsoftword.exe' — legitimate Microsoft Word is always in Program Files.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "Known Domains & API",
        content: [
          "Primary domain: hxsoftwares.com",
          "API endpoint: api.hxsoftwares.com",
          "Live API path: https://api.hxsoftwares.com/smoothie — visible in FiveM process memory.",
          "Encoded variants: hxsoftwares.com0Y0, *.hxsoftwares.com0 (TLS certificate encoding artifacts).",
        ],
      },
    ],
    indicators: [
      "updated.exe — SHA-256: b421fab6... | 8,291,840 bytes | DPS: 2025/04/07:16:07:09",
      "api.hxsoftwares.com in svchost.exe (20 hits, 38 chars)",
      "hxsoftwares.com in lsass.exe (16 hits — domain variants + certificate strings)",
      "314 hits in FiveM_GTAProcess.exe including https://api.hxsoftwares.com/smoothie",
      "libcurl string: 'Connection #0 to host api.hxsoftwa...' in FiveM process",
      "USN Journal: microsoftword.exe rename from updated.exe at 07.05.2025 13:31",
    ],
    screenshots: [
      { src: "/assets/HXFiveMSoftware.png", caption: "HX — cheat software interface overview" },
      { src: "/guides/hx/svchost.png", caption: "svchost.exe — 20 results for api.hxsoftwares.com (38 chars) at base 0x256ea684000 / 0x256ea6cc000" },
      { src: "/guides/hx/lsass.png", caption: "lsass.exe — 16 results: hxsoftwares.com variants, *.hxsoftwares.com0, api.hxsoftwares.com" },
      { src: "/guides/hx/fivem.png", caption: "FiveM_GTAProcess.exe — 314 results including https://api.hxsoftwares.com/smoothie and libcurl connection string" },
      { src: "/guides/hx/journal.png", caption: "USN Journal — microsoftword.exe rename from updated.exe at 07.05.2025 13:31:17" },
    ],
    notes:
      "The 314 hits in FiveM_GTAProcess.exe with the full /smoothie API URL is the most definitive indicator — no legitimate FiveM process references hxsoftwares.com. The microsoftword.exe rename means the loader will not appear by its real name in the process list.",
  },
  susano: {
    overview:
      "Susano (also known as Lemon.exe) is identified by its API domain (api.susano.re) in memory, a randomly-named DLL + auth.json pair on disk, a config file (favorites.cfg) in a random-name folder on C:, and FiveM memory inflation. Its stealth mode actively deletes Prefetch entries.",
    sections: [
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators",
        content: [
          "Scan svchost.exe for 'api.susano.re' — confirmed: 4 results (26 chars each) including partial 'pi.susano.re' (24 chars).",
          "Scan lsass.exe for 'api.susano.re' — confirmed: 14 results with variants 'api.susano.re0Y0' (17 chars), 'api.susano.re0' (15 chars), and 'api.susano.re' (14–26 chars).",
          "DNS, LSASS, and the FiveM process all show api.susano.re simultaneously when active.",
          "Search System Informer Browser (Point 4) for all entries containing 'susano.re'.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "Lemon.exe — Known Hashes",
        content: [
          "Susano's main executable is named lemon.exe — confirmed size: 27,938,605 bytes.",
          "SHA-1: cdcb51288fb44d2a2365a0b201cffe072286519e",
          "SHA-256: 67d49298255a2a1bd44cbcea4d6a7fa99ae9f08459e613bb7db3122fb355b4f9",
          "MD5: 696b84dad66424ff8c92a6fd0a34481b",
          "USN Journal shows lemon.exe entries on 28.04.2025 — search JournalTrace for 'lemon' even if the file is deleted.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "File Artifacts on Disk",
        content: [
          "A large randomly-named DLL (e.g. '94blvt1mfgnw8.dll', ~4053 KB) is dropped in a language pack or system subfolder alongside an 'auth.json' (1 KB) — both share the exact same creation timestamp.",
          "Susano also drops a 'favorites.cfg' config file inside a random-string folder on C: (e.g. C:\\a7b2k9\\favorites.cfg). Run JournalTrace and search 'favorites' to find the exact path.",
          "Warning: The random config folder on C: is only created if the user actively saved settings — it may not always be present.",
          "Susano is currently generating DLLs at high speed in random-name folders on C: — any cryptic folder at C:\\ root deserves closer inspection.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "Stealth Mode — Prefetch Deletion",
        content: [
          "Susano Stealth Mode actively deletes Prefetch entries to cover its tracks.",
          "In JournalTrace, check the Prefetch folder record — if it is completely empty, Stealth Mode was running.",
          "An empty Prefetch record is a clear indicator even when no other artifacts remain on disk.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "FiveM Memory Inflation (System Informer)",
        content: [
          "Susano inflates FiveM's SizeOfImage and Working Set. Open System Informer and examine the FiveM GTAProcess.",
          "Legitimate FiveM: Total WS ≈ 75 MB. With Susano active: Total WS ≈ 115 MB+ (~40 MB larger).",
          "In the Memory tab, the FiveM image entry will show a significantly higher Total WS (e.g. 71 MB Private WS vs. ~3 MB on a clean system).",
          "If the Working Set is elevated, the injector is still running.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Discord, Browser & NVIDIA Checks",
        content: [
          "Check Discord Authorized Apps — if 'Susano' is listed as an authorized application, that's a direct confirmation.",
          "Check browser history and Downloads for 'susano.re' — look for any files downloaded from that domain.",
          "In System Informer Explorer (Point 5): select all entries and search specifically for 'hwid.exe'.",
          "In NVIDIA Control Panel → 'Add executables': scroll the list for suspicious .exe names or icons that don't match installed software.",
          "In Windows Settings → Data Usage: search explicitly for 'Lemon.exe' to find evidence of its network activity.",
        ],
      },
    ],
    indicators: [
      "'api.susano.re' in svchost.exe memory (4 hits)",
      "'api.susano.re' variants in lsass.exe memory (14 hits)",
      "lemon.exe present or in USN Journal (SHA-256: 67d49298...)",
      "favorites.cfg in random-string C:\\ folder",
      "Randomly-named DLL + auth.json with matching timestamps",
      "Empty Prefetch record in JournalTrace (Stealth Mode)",
      "FiveM Total WS > 100 MB in System Informer",
      "Susano listed in Discord Authorized Apps",
    ],
    screenshots: [
      { src: "/assets/SusanoFiveMSoftware.png", caption: "Susano — cheat software interface overview" },
    ],
    notes:
      "Stealth Mode makes Susano harder to catch — if Prefetch is empty and memory strings are gone, fall back to USN Journal (lemon.exe entries), the favorites.cfg path, and FiveM memory size as confirmation.",
  },
  ambani: {
    overview:
      "Ambani (ambani.dev) uses loader.exe (8.59 MB, VMProtect-packed) downloaded directly to C:\\Users\\[user]\\Downloads. Windows Defender flags it as Trojan:Script/Wacatac.H!ml with Status Active. msedge.exe retains the ambani.dev domain and https://ambani.dev/products/success URL — the post-purchase activation page — confirming the user completed checkout. VirusTotal: 20+/72 detections including ESET Win32/Packed.VMProtect.ACX, CrowdStrike 90% confidence, Cynet score:100.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes — loader.exe",
        content: [
          "File: loader.exe — Size: 9,017,856 bytes (8.59 MB) — Path: C:\\Users\\oemer\\Downloads\\loader.exe",
          "SHA-256: c56f83f54e6ad7fcdd060592ebb8d794cfb9c1ba955f97028cfc6d69d30fea32",
          "SHA-1: a66127a0de910df6bd5ea350da4e3846c1c67d9e",
          "MD5: cbfbd20b78cbb59f82562a95a30709d8",
          "Created: 16.01.2026 22:17:15 — Modified: 16.01.2026 22:17:20 (5-second write window = fast download completion).",
          "Packed with VMProtect — ESET-NOD32: Win32/Packed.VMProtect.ACX Trojan.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — msedge.exe",
        content: [
          "Scan msedge.exe (PID 46492) for 'ambani' or 'ambani.dev' — confirmed: 5 results.",
          "Ambani (12 chars) and 's | Ambani' (20 chars) at base 0x24549bd0000 — panel name/title string.",
          "https://ambani.dev/ (19 chars) at base 0x760c00078000.",
          "Ambani (6 chars) at base 0x760c00a9c000.",
          "https://ambani.dev/products/success (35 chars) at base 0x760c00cc4000 — the post-purchase success page URL, confirming the user bought and activated the cheat.",
          "Even if browser history is cleared, these URLs persist in Edge memory until the browser restarts.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Prefetch",
        content: [
          "Prefetch: LOADER.EXE-F7F9ECCC.pf — Path: C:\\USERS\\OEMER\\DOWNLOADS\\LOADER.EXE.",
          "Last execution: 2026-01-16 22:17:23 — PF creation: 2026-01-16 21:17:25.",
          "The prefetch file is flagged in PrefetchParser (Show Flagged Files Only) alongside EDG6134.TMP — confirming loader.exe was unsigned and suspicious.",
          "Even if loader.exe is deleted from Downloads, the prefetch file persists in C:\\Windows\\Prefetch\\.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "Windows Defender Alert",
        content: [
          "Defender detection: Trojan:Script/Wacatac.H!ml — Status: Aktiv (Active) — 16.01.2026 22:31.",
          "File path: C:\\Users\\oemer\\Downloads\\loader.exe — exact download path confirmed.",
          "Status 'Active' means Defender detected the threat but it was NOT removed — the cheat was still running.",
          "Check Windows Security history (Event Viewer → Windows Defender → Operational) for this event.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "VirusTotal",
        content: [
          "VirusTotal: 20+/72 vendors — SHA-256: c56f83f54e6ad7fcdd060592ebb8d794cfb9c1ba955f97028cfc6d69d30fea32.",
          "Key detections: ESET-NOD32: Win32/Packed.VMProtect.ACX Trojan | CrowdStrike: Win/malicious_confidence_90% | Cynet: Malicious (score:100) | Elastic: Malicious (high Confidence) | Microsoft: Trojan:Win32/Wacatac.B!ml.",
          "Multiple vendors identify: Gen:Variant.Application.Lazy.4036 (ALYac, BitDefender, Emsisoft, eScan, GData) — a shared .NET lazy-loading trojan family.",
          "McAfee: Real Protect-LS!CBFBD20B78CB — the hash suffix matches the MD5 (cbfbd20b78cb...), confirming sample identity.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "Executable Disguise (Legacy)",
        content: [
          "Older Ambani samples renamed to 'microsoftword.exe' — confirmed by USN Journal rename events.",
          "Three rename operations at identical USN 431399096 timestamp indicate automated rename on execution.",
          "Newer loader.exe variant stays as loader.exe in Downloads — no rename, relies on VMProtect for AV evasion instead.",
          "Check JournalTrace for both 'microsoftword.exe' and 'loader.exe' rename/create events.",
        ],
      },
    ],
    indicators: [
      "loader.exe — SHA-256: c56f83f5... | 9,017,856 bytes | C:\\Users\\[user]\\Downloads\\",
      "msedge.exe — https://ambani.dev/products/success (35 chars) — post-purchase activation page",
      "Prefetch: LOADER.EXE-F7F9ECCC.pf — C:\\USERS\\OEMER\\DOWNLOADS\\LOADER.EXE — flagged unsigned",
      "Windows Defender: Trojan:Script/Wacatac.H!ml — Status Active — 16.01.2026 22:31",
      "ESET-NOD32: Win32/Packed.VMProtect.ACX Trojan | Cynet: Malicious (score:100)",
      "msedge.exe: 'Ambani', 's | Ambani', https://ambani.dev/ (5 hits)",
      "USN Journal: microsoftword.exe rename events (older variant)",
    ],
    screenshots: [
      { src: "/assets/AmbaniFiveMSoftware.png", caption: "Ambani — cheat software interface overview" },
      { src: "/guides/ambani/loader-properties.png", caption: "loader.exe — 9,017,856 bytes — C:\\Users\\oemer\\Downloads\\ — Created 16.01.2026 22:17:15" },
      { src: "/guides/ambani/virustotal.png", caption: "VirusTotal 20+/72 — ESET: VMProtect.ACX Trojan | CrowdStrike 90% | Cynet score:100 | Microsoft: Wacatac.B!ml" },
      { src: "/guides/ambani/msedge.png", caption: "msedge.exe (46492) — 5 hits: Ambani, https://ambani.dev/, https://ambani.dev/products/success" },
      { src: "/guides/ambani/prefetch.png", caption: "PrefetchParser — LOADER.EXE-F7F9ECCC.pf flagged — C:\\USERS\\OEMER\\DOWNLOADS\\LOADER.EXE — 2026-01-16 22:17:23" },
      { src: "/guides/ambani/defender.png", caption: "Windows Defender: Trojan:Script/Wacatac.H!ml — Status Active — 16.01.2026 22:31 — C:\\Users\\oemer\\Downloads\\loader.exe" },
      { src: "/guides/ambani/panel.png", caption: "ambani.dev panel login — 'Sign in to continue to ambani' — confirms cheat website identity" },
    ],
    notes:
      "The https://ambani.dev/products/success URL in msedge.exe memory is extremely incriminating — it proves the user completed the purchase flow, not just visited the site. Status 'Active' in Defender means it detected but failed to remove the threat — loader.exe was already injected.",
  },
  kazo: {
    overview:
      "KaZo disguises its loader as Teams.exe (Microsoft Teams impersonation) — only 846 KB, far smaller than the real Teams client. It is VMProtect-packed (ESET: Win64/Packed.VMProtect.AM) and detected by 20+/72 VirusTotal vendors under the 'Whisperer' family. Prefetch: TEAMS.EXE-1D03A553.pf (10 KB) and a shortcut in AppData\\Roaming\\Microsoft confirm execution.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes — Teams.exe",
        content: [
          "File: Teams.exe (Microsoft Teams disguise) — Size: 867,072 bytes (846 KB) — C:\\Users\\oemer\\Downloads\\Teams.exe",
          "SHA-256: 48d0a3f845d7df80666b32a676126d9e4b0ad5cb286e532d155a38eb36276727",
          "SHA-1: 1cdb0035e19acb20e81b4cd05607e8e1aacafd88",
          "MD5: a6366805d6a2d49ca5478875fc3d77a3",
          "Created: 14.01.2026 16:26:15 — Modified: 14.01.2026 16:26:16.",
          "Real Microsoft Teams installer is 100+ MB — 846 KB is immediately suspicious.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "VMProtect & Whisperer Family",
        content: [
          "ESET-NOD32: Win64/Packed.VMProtect.AM Suspicious — confirms VMProtect packing.",
          "Multiple vendors identify the 'Whisperer' family: AhnLab: Malware/Win.Whisperer.R755786 | Arcabit: Trojan.Whisperer.1.0000002000 | BitDefender/Emsisoft/eScan/GData: Gen:Heur.Whisperer.1.0000002000.",
          "CrowdStrike: Win/malicious_confidence_90% | Cynet: Malicious (score:100) | Elastic: Malicious (high Confidence) | DeepInstinct: MALICIOUS.",
          "McAfee: Ti!48D0A3F845D7 — hash-based detection matching the MD5 prefix.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Prefetch & Shortcut",
        content: [
          "Prefetch: TEAMS.EXE-1D03A553.pf (10 KB) — C:\\Windows\\prefetch — 14.01.2026 16:40.",
          "TEAMS.EXE-1D03A553.pf.lnk (1 KB) in C:\\Users\\oemer\\AppData\\Roaming\\Microsoft\\ — 14.01.2026 16:46.",
          "The .lnk shortcut in AppData\\Roaming\\Microsoft is created automatically when a file is pinned or recently accessed — confirms the user intentionally launched it.",
          "Both files appear in Everything search — even if Teams.exe is deleted, prefetch and LNK artifact remain.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "Size Check — Teams Disguise",
        content: [
          "Key detection: legitimate Microsoft Teams executable is 100+ MB. KaZo's Teams.exe is only 846 KB.",
          "Check file location: real Teams lives in C:\\Users\\[user]\\AppData\\Local\\Microsoft\\Teams\\ — never in Downloads.",
          "File description 'Teams' in properties is set by the PE version info — not an OS label.",
          "Hash verification against real Teams binaries will immediately reveal the fake.",
        ],
      },
    ],
    indicators: [
      "Teams.exe in C:\\Downloads — only 846 KB (real Teams is 100+ MB)",
      "SHA-256: 48d0a3f845d7df... | SHA-1: 1cdb0035e19acb... | MD5: a6366805d6a2d4...",
      "ESET: Win64/Packed.VMProtect.AM | Whisperer family (AhnLab, BitDefender, GData)",
      "CrowdStrike 90% confidence | Cynet score:100 | Microsoft: Trojan:Win32/Wacatac.B!ml",
      "Prefetch: TEAMS.EXE-1D03A553.pf (10 KB) — 14.01.2026 16:40",
      "LNK shortcut: TEAMS.EXE-1D03A553.pf.lnk in AppData\\Roaming\\Microsoft",
    ],
    screenshots: [
      { src: "/assets/KazoFiveMSoftware.png", caption: "KaZo — cheat software interface overview" },
      { src: "/guides/kazo/virustotal.png", caption: "VirusTotal 20+/72 — Whisperer family, VMProtect.AM, CrowdStrike 90%, Cynet 100, Microsoft Wacatac.B!ml" },
      { src: "/guides/kazo/teams-properties.png", caption: "Teams.exe properties — 867,072 bytes (846 KB) — C:\\Users\\oemer\\Downloads\\ — Created 14.01.2026" },
      { src: "/guides/kazo/everything.png", caption: "Everything search — Teams.exe (847 KB) + TEAMS.EXE-1D03A553.pf (10 KB) + .pf.lnk in AppData\\Roaming" },
    ],
    notes:
      "The size check alone is enough to flag this — 846 KB for 'Teams' is impossible. Any Teams.exe outside of C:\\Users\\[user]\\AppData\\Local\\Microsoft\\Teams\\ should be treated as malicious regardless of the filename.",
  },
  keyser: {
    overview:
      "Keyser uses loader.exe (16.97 MB) as its entry point and connects to api.keyser-dashboard.com. Memory hits appear in lsass and DNS. It drops a RAR archive (nIYaKEuv.rar) into C:\\keyser_dmp, injects 94blvt1mfgnw8.dll, creates auth.json, and leaves a prefetch entry. DPS confirms loader execution at 2025/07/13:03:47:46.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes",
        content: [
          "File: loader.exe — Size: 16,971,264 bytes (16.17 MB)",
          "SHA-1: d6a7a2e49016a246ebdd507b9356433c41c4f07f",
          "MD5: 26f1a7039ba43c8e1b1b0bd5677c7bee",
          "DPS timestamp: !!loader.exe!2025/07/13:03:47:46!0! — confirms execution date and time",
          "PcaSVC address in svchost: 0x1ef1000",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators",
        content: [
          "Scan lsass.exe for 'api.keyser-dashboard.com' — appears in multiple memory regions.",
          "Scan svchost.exe (DNS client) for 'api.keyser-dashboard.com' — DNS resolution cache hit confirms live connection.",
          "Both hits together confirm the cheat was active during the session.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "keyser_dmp Folder & RAR Drop",
        content: [
          "Keyser creates a 'keyser_dmp' folder at the root of the C:\\ drive.",
          "Inside keyser_dmp: nIYaKEuv.rar — Size: 6,546 KB (6.4 MB) — random-named RAR archive.",
          "The RAR contains the cheat payload — presence of this file with a random name inside keyser_dmp is definitive.",
          "Check C:\\keyser_dmp\\ for any .rar file regardless of name.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "DLL & Config Drops",
        content: [
          "Keyser drops 94blvt1mfgnw8.dll — randomly named DLL injected into game process.",
          "auth.json is created alongside the DLL — stores session/authentication token.",
          "Both files may be in %AppData%, %Temp%, or the keyser_dmp folder depending on version.",
          "Hash the DLL and cross-reference — legitimate DLLs do not have random 14-char hex names.",
        ],
      },
      {
        icon: <Terminal className="h-4 w-4" />,
        title: "Chrome Download Artifact",
        content: [
          "loader.exe is distributed via direct browser download — Chrome renames it 'loader.exe.crdownload' during download.",
          "After download completes, Chrome renames it to 'loader.exe' — both names appear in USN Journal and Chrome history.",
          "Search USN Journal for 'loader.exe.crdownload' or 'loader.exe' in the Downloads folder.",
          "Chrome memory also retains the download URL for api.keyser-dashboard.com.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Prefetch & Self-Deleting Launcher",
        content: [
          "Prefetch: LOADER.EXE-1359163.pf — Size: 33,228 bytes — confirms loader.exe was executed.",
          "PrefetchParser shows execution time, run count, and files accessed during startup.",
          "Legacy artifact: 'Blazing_Pack_Event.exe' (old launcher name) — creates + deletes itself within same second.",
          "JournalTrace search for 'Blazing_Pack_Event' or 'loader.exe' will expose both artifacts.",
        ],
      },
    ],
    indicators: [
      "loader.exe — SHA-1: d6a7a2e49016a246ebdd507b9356433c41c4f07f | 16,971,264 bytes",
      "DPS: !!loader.exe!2025/07/13:03:47:46!0! in svchost memory",
      "'api.keyser-dashboard.com' in lsass.exe and svchost.exe DNS",
      "C:\\keyser_dmp\\nIYaKEuv.rar (6,546 KB random-named RAR)",
      "94blvt1mfgnw8.dll random-named injection DLL + auth.json",
      "Prefetch: LOADER.EXE-1359163.pf (33,228 bytes)",
      "Chrome: loader.exe.crdownload rename artifact in USN Journal",
    ],
    screenshots: [
      { src: "/assets/KeyserFiveMSoftware.png", caption: "Keyser — cheat software interface overview" },
      { src: "/guides/keyser/loader-hashes.png", caption: "loader.exe — SHA-1: d6a7a2e4... | MD5: 26f1a703... | 16,971,264 bytes" },
      { src: "/guides/keyser/dps-svchost.png", caption: "svchost.exe DPS — !!loader.exe!2025/07/13:03:47:46!0! at PcaSVC 0x1ef1000" },
      { src: "/guides/keyser/lsass-dns.png", caption: "lsass.exe + DNS — api.keyser-dashboard.com memory hits" },
      { src: "/guides/keyser/keyser-dmp.png", caption: "C:\\keyser_dmp\\ — nIYaKEuv.rar (6,546 KB)" },
      { src: "/guides/keyser/dll-drop.png", caption: "94blvt1mfgnw8.dll + auth.json — injected DLL and auth token drop" },
      { src: "/guides/keyser/journal.png", caption: "USN Journal — loader.exe.crdownload rename + loader.exe entries" },
    ],
    notes:
      "loader.exe is the primary evidence — if the file is gone, the prefetch (LOADER.EXE-1359163.pf) and DPS entry (2025/07/13:03:47:46) prove it ran. The keyser_dmp folder with a random-named RAR is a secondary definitive indicator.",
  },
  "tz-tzx": {
    overview:
      "TZ/TZX disguises its loader as legitimate Windows or browser processes (firefox.exe, taskthow.exe) and connects to api.tzproject.com. Memory hits appear in svchost.exe (DNS), lsass.exe, and FiveM_GTAProcess.exe simultaneously. It also drops packages.json into C:\\Windows\\System32, creates imgui.ini in the GTA V folder, and leaves a prefetch and USN Journal trail.",
    sections: [
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators",
        content: [
          "Scan svchost.exe (DNS, PID varies) for 'api.tzproject.com' — confirmed: 5 results (34 chars each) at base addresses 0x23a4df00000, 0x23a4df19000 (×3), 0x23a4e513000.",
          "Scan lsass.exe for 'api.tzproject.com' — confirmed: 13 results, mix of 34 and 17 chars, across base addresses 0x19128ec7000, 0x19128ec7000, 0x19129041000 (×3), 0x191290a2000, 0x1912915f000 (×2), 0x191291a1000 (×3), 0x19129859000 (×2).",
          "Scan FiveM_GTAProcess.exe — confirmed: 1 result (34 chars) at address 0x1492032d7e0 / base 0x149202d4000.",
          "All three processes showing the domain simultaneously is a definitive positive.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "taskthow.exe — New Loader Variant",
        content: [
          "New TZX loader disguised as 'taskthow.exe' (mimics legitimate Windows 'taskhostw.exe' — note the missing 'w' and transposed letters).",
          "Confirmed size: 7,434,240 bytes.",
          "SHA-1: fdaf1a8441f50f05f5174147ee47f1094fc6c2ef",
          "SHA-256: e0669f468852c41db8d60323777b3226fcaf3ac64b9d07e35955de834ab2d2a0",
          "MD5: 1935197a8b7a8b6bccb48eb9da254cd5",
          "DPS timestamp: !2025/03/15:14:38:02!",
          "PcaSVC entry: 0xf19000",
          "Loader path pattern: C:\\Users\\[user]\\OneDrive\\Pulpit\\loaders → renames to C:\\Users\\[user]\\OneDrive\\Pulpit\\tzx",
          "USN Journal confirms: taskthow.exe writes to \\loaders folder, then renames file (old name → new name) and moves to \\tzx folder.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "firefox.exe — Original Loader Hashes",
        content: [
          "Original TZ loader named firefox.exe or firefox_beta.exe — size: 5,494,272 bytes.",
          "SHA-1: 874ce0252e8b5866f429bd726a65add81b62aa87",
          "SHA-256: 2bebd0687e7f0c941a7eeefc27cba39520ae631e16b21b61179d1f989c212cfb",
          "MD5: b3bf72f8ccf4f32301418951af5513e6",
          "DPS timestamp: !2025/01/14:11:41:43! — appears as '!!firefox.exe!2025/01/14:11:41:43!0!' in svchost memory.",
          "Path pattern: C:\\Users\\[user]\\..\\loaders\\TZ\\testing\\firefox_beta.exe",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "DPS Memory Entries",
        content: [
          "Scan svchost.exe for DPS entries — TZ leaves '!!launcher.exe!2042/05/26:23:26:27!0!' (74 chars) and '!!firefox.exe!2025/01/14:11:41:43!0!' (72 chars) in svchost memory.",
          "The launcher.exe entry with a far-future date (2042) is a deliberate anti-forensics timestamp — this is highly suspicious.",
          "DPS scan confirmed 34 results total in svchost.exe — search for 'launcher.exe' and 'firefox.exe' entries specifically.",
          "taskthow.exe DPS timestamp: !2025/03/15:14:38:02! — search svchost for '!!taskthow.exe!' as well.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "packages.json in System32",
        content: [
          "TZX drops a 'packages.json' file into C:\\Windows\\System32 — visible via JournalTrace (USN Journal).",
          "JournalTrace shows multiple writes: packages.json created repeatedly on the same date/time at C:\\Windows\\System32.",
          "USN entries: 4454749128, 4454749216, 4454749304, 4456290504, 4456290592 — all 'packages.json' in System32.",
          "This is not a legitimate Windows file in System32 — any packages.json there is a strong TZX indicator.",
          "Check via JournalTrace: navigate to C: → Windows → System32 and filter by filename 'packages.json'.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Prefetch Evidence",
        content: [
          "TZX loader leaves a Prefetch file (SVCHOST.EXE-93D24B2.pf and TASKHOSTW.EXE-2E5D4B75.pf visible in Prefetch folder).",
          "Check C:\\Windows\\Prefetch for entries matching the loader name — taskthow.exe will appear as TASKTHOW.EXE-[hash].pf.",
          "Prefetch timestamps reveal the exact execution time of the loader — compare with FiveM session logs.",
          "Note: an empty Prefetch folder indicates Stealth Mode may be active (seen with Susano as well).",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "imgui.ini Config File",
        content: [
          "TZ drops an 'imgui.ini' file inside the GTA V folder — the cheat menu's UI layout config.",
          "Contents confirm TZ window sections: [Window][Debug##Default], [Window][##main_notify], [Window][mdl].",
          "The [mdl] window at Size=1920,1080 is the main overlay window at full resolution.",
          "Search the GTA V directory and all FiveM cache paths for imgui.ini files that don't belong to legitimate software.",
        ],
      },
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Known Domains",
        content: [
          "Primary API: api.tzproject.com",
          "Base domain: tzproject.com",
          "Both appear in LSASS simultaneously: 'LSASS: tzproject.com / api.tzproject.com'.",
          "DNS (svchost): api.tzproject.com — 5 confirmed hits.",
          "FiveM_GTAProcess.exe: api.tzproject.com — 1 direct hit.",
        ],
      },
    ],
    indicators: [
      "'api.tzproject.com' in svchost.exe DNS memory (5 hits, 34 chars)",
      "'api.tzproject.com' in lsass.exe (13 hits, mix of 34 and 17 chars)",
      "'api.tzproject.com' in FiveM_GTAProcess.exe (1 hit, base 0x149202d4000)",
      "taskthow.exe outside Windows path — SHA-256: e0669f46... / 7,434,240 bytes",
      "firefox.exe / firefox_beta.exe outside Firefox install — SHA-256: 2bebd068... / 5,494,272 bytes",
      "DPS entry '!!launcher.exe!2042/...' with future date in svchost",
      "packages.json in C:\\Windows\\System32 (visible in JournalTrace)",
      "imgui.ini with [Window][mdl] section in GTA V folder",
      "TASKTHOW.EXE prefetch entry in C:\\Windows\\Prefetch",
      "USN Journal: taskthow.exe file create + rename in OneDrive\\Pulpit\\loaders → \\tzx",
    ],
    screenshots: [
      { src: "/assets/TZFiveMSoftware.png", caption: "TZ / TZX — cheat software interface overview" },
      { src: "/guides/tz/svchost-dns.png", caption: "svchost.exe (PID 2828) — 5 hits for api.tzproject.com (34 chars each) across base addresses 0x23a4df00000 and 0x23a4df19000" },
      { src: "/guides/tz/lsass.png", caption: "lsass.exe (PID 892) — 13 hits for api.tzproject.com, mix of 34 and 17 chars across 6+ memory regions" },
      { src: "/guides/tz/fivem-process.png", caption: "FiveM_GTAProcess.exe (PID 15248) — 1 direct hit at 0x1492032d7e0 / base 0x149202d4000" },
      { src: "/guides/tz/prefetch.png", caption: "Prefetch folder — SVCHOST.EXE-93D24B2.pf and TASKHOSTW.EXE-2E5D4B75.pf visible after TZX execution" },
      { src: "/guides/tz/packages-json.png", caption: "JournalTrace — packages.json created multiple times in C:\\Windows\\System32 (USN entries at 22:10)" },
      { src: "/guides/tz/usn-journal.png", caption: "USN Journal — taskthow.exe creates files in \\loaders, renames and moves to \\tzx folder at 19:41" },
      { src: "/guides/tz/loader-console.png", caption: "TZ loader (firefox_beta.exe) console output — 'Welcome back! Loading dependencies...'" },
      { src: "/guides/tz/login-screen.png", caption: "TZ login screen with username/password authentication" },
    ],
    notes:
      "Two confirmed loader variants: firefox.exe (5.2 MB) and taskthow.exe (7.1 MB). The taskthow.exe name is a deliberate typo of taskhostw.exe to blend into the process list. packages.json in System32 is one of the most unique TZX artifacts — no legitimate Windows component creates this file there.",
  },
  seryx: {
    overview:
      "Seryx is a newer FiveM cheat focused on stealth, using multiple layers of obfuscation and a clean architecture to minimize disk artifacts. Detection relies heavily on memory analysis and behavioral indicators.",
    sections: [
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "Obfuscation Layers",
        content: [
          "Seryx encrypts its payload with a per-installation key, making static hash matching unreliable.",
          "The loader performs self-deletion immediately after injection.",
          "String obfuscation is used throughout — runtime decryption means strings only appear in memory.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory Indicators",
        content: [
          "Look for memory regions with unusual entropy inside FiveM.exe — encrypted code has entropy above 7.5.",
          "Seryx hooks several Windows API functions; look for modified bytes at the start of ntdll exports.",
          "An injected region with no backing file on disk (private committed memory) is a strong indicator.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "Residual Artifacts",
        content: [
          "Despite self-deletion, prefetch files, shimcache, and amcache entries survive.",
          "Check Windows Event Logs for process creation events referencing the Seryx loader path.",
          "Seryx's update mechanism downloads to a predictable temp path — check Recent Files.",
        ],
      },
    ],
    indicators: [
      "High-entropy private memory region in FiveM.exe",
      "Hooked ntdll export with modified entry bytes",
      "Prefetch entry for self-deleted loader",
      "Process creation event log referencing suspicious path",
      "Matching runtime string from Seryx memory strings list",
    ],
    screenshots: [
      { src: "/assets/SeryxFiveMSoftware.png", caption: "Seryx — cheat software interface overview" },
    ],
    notes:
      "Static analysis is largely ineffective against Seryx. Focus on memory forensics and Windows artifact analysis (prefetch, amcache, event logs).",
  },
  "color-trigger-bots": {
    overview:
      "Color-based aim assist and trigger bots work by reading screen pixels rather than injecting into game memory, making them harder to detect through traditional process inspection. They operate as standalone external processes.",
    sections: [
      {
        icon: <Eye className="h-4 w-4" />,
        title: "How They Work",
        content: [
          "Color bots scan a defined screen region for a target highlight color (e.g., red enemy outlines) and move the mouse toward it.",
          "Trigger bots scan a pixel at the crosshair — when it matches the target color, they simulate a mouse click.",
          "Both types run as separate processes with no interaction with the game binary.",
          "Hardware-emulated inputs (via USB HID spoofing) are used by advanced versions to bypass input monitoring.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "File & Process Artifacts",
        content: [
          "Look for Python scripts, AutoHotkey scripts, or compiled executables in user directories.",
          "Common tools include Arduino sketches, Arduino-based USB HID devices, or small C# executables.",
          "Check for GDI screenshot or BitBlt API usage patterns in running processes.",
          "Configuration files often contain color threshold values and scan area coordinates.",
        ],
      },
      {
        icon: <AlertTriangle className="h-4 w-4" />,
        title: "Behavioral Detection",
        content: [
          "Inhuman reaction times — sub-50ms click-to-fire after target acquisition — are the main behavioral indicator.",
          "Mouse movement will snap to targets in an unnatural straight line rather than a curved human path.",
          "Check for unusual CPU spikes from a non-game process correlated with in-game activity.",
          "Screen capture APIs (BitBlt, GetDIBits) being called at high frequency from a non-game process.",
        ],
      },
    ],
    indicators: [
      "Python/AHK script with pixel color scanning logic",
      "Process calling BitBlt at high frequency",
      "Arduino/USB HID device with non-standard firmware",
      "Config file with color threshold and scan coordinates",
      "Sub-50ms reaction time in session recordings",
    ],
    notes:
      "Hardware-based color bots (Arduino/Raspberry Pi) leave no software trace. Physical device inspection may be required for confirmed hardware cheaters.",
  },
  bypasses: {
    overview:
      "During FiveM PC checks, suspects may attempt to hide evidence using various bypass techniques. Understanding these techniques helps checkers look in the right places and avoid being deceived.",
    sections: [
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "File Hiding Techniques",
        content: [
          "Files may be hidden using Windows hidden/system attributes — ensure your tools show hidden files.",
          "Alternate Data Streams (ADS) can conceal data within legitimate files — use 'dir /r' or ADS scanners.",
          "Renamed file extensions (e.g., .dll renamed to .jpg) are common — check file headers, not just extensions.",
          "Files deleted but not overwritten can be recovered with standard forensic tools.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Process & Memory Hiding",
        content: [
          "DKOM (Direct Kernel Object Manipulation) can hide processes from Task Manager — use kernel-level tools.",
          "Process hollowing: a legitimate process is started and its memory replaced with cheat code.",
          "Handle duplication allows a hidden process to remain active without appearing in standard listings.",
          "Check for discrepancies between process listings from different tools (Task Manager vs. Process Hacker).",
        ],
      },
      {
        icon: <AlertTriangle className="h-4 w-4" />,
        title: "Evidence Destruction",
        content: [
          "Suspects may run file shredders before the check — look for shredder software install evidence.",
          "Disk wipe tools leave their own artifacts (empty space overwriting patterns, install logs).",
          "Recently cleared browser history or event logs is suspicious — logs should have consistent gaps.",
          "Windows Volume Shadow Copies may preserve deleted files — check VSS availability.",
        ],
      },
      {
        icon: <Terminal className="h-4 w-4" />,
        title: "VM & Sandbox Evasion",
        content: [
          "Some cheats refuse to run inside a VM — if the suspect's system shows VM artifacts, investigate further.",
          "A clean secondary Windows install or bootable USB can be used to cheat while the 'checked' OS stays clean.",
          "Check bootloader entries (bcdedit) for secondary OS installations.",
          "Virtualization software (VMware, VirtualBox, Hyper-V) with a recent guest machine is suspicious.",
        ],
      },
    ],
    indicators: [
      "File shredder or disk wipe software installed",
      "Cleared event logs with suspicious time gaps",
      "Multiple OS boot entries in bcdedit",
      "VM guest machine with recent activity",
      "ADS found on files in user directories",
      "Process listing discrepancy between tools",
    ],
    notes:
      "Always document your findings with screenshots before the suspect can interfere. A suspect who is uncooperative or disconnects during a check should be treated as a failed check.",
  },
  "skript-gg": {
    overview:
      "Skript.gg disguises its loader as TeamSpeak 3 (ts3client_win64.exe / ts3client_win64.dll). Memory hits appear in lsass.exe (5 results: skript.gg, *.skript.gg0). DPS entry in svchost confirms loader execution. The loader also leaves a file bundle: ts3client_win64.dll (14.4 MB), ts3client_win64.exe (2.6 MB), and a small config file (XhLgUana, 1 KB).",
    sections: [
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — lsass.exe",
        content: [
          "Scan lsass.exe for 'skript.gg' — confirmed: 5 results.",
          "skript.gg (10 chars) at 0x216652100d4 / base 0x21665200000",
          "*.skript.gg0 (12 chars) at 0x216652100e0 / base 0x21665200000",
          "skript.gg (18 chars) at 0x21665460d58 / base 0x21665400000",
          "skript.gg (18 chars) at 0x216654c40a0 / base 0x216654b6000",
          "skript.gg (18 chars) at 0x216654ca5f8 / base 0x216654ca000",
          "The '*.skript.gg0' variant is a wildcard-encoded domain string used in certificate pinning.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "DPS Entry in svchost.exe",
        content: [
          "Scan svchost.exe DPS — confirmed: !!ts3client_win64.exe!2025/03/19:17:36:07!0! (88 chars) at base 0x179cd6a3000.",
          "This entry proves ts3client_win64.exe was executed as a program tracked by Windows DPS at 17:36 on 19.03.2025.",
          "Other DPS entries visible: !!JournalTrace.exe!2043/...!, !!PrefetchParser.exe!2025/01/...! — the checker tools themselves.",
          "Search svchost for '!!ts3client_win64.exe!' specifically.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "TeamSpeak Loader Bundle",
        content: [
          "Loader package drops 3 files into the same directory:",
          "ts3client_win64.exe — 2,693 KB (2.6 MB) — the main loader executable",
          "ts3client_win64.dll — 14,793 KB (14.4 MB) — the main cheat payload DLL",
          "XhLgUana — 1 KB — unnamed config/token file",
          "SHA-256 (ts3client_win64.exe): ac3cd1db891bef64832bc7bb3e52767754b9a3d470d0564b5f9828ced5967eaa",
          "SHA-1: c7b82aabfffac51a4a9f25ba77e3db2872cd3862 | MD5: 03dae791737f17d00f4ad747294f0ecf | Size: 1,958,400 bytes",
          "DPS timestamp: !2024/09/25:08:40:13! | PcaSVC: 0x1e9000",
          "VirusTotal: 19/72 vendors flag as malicious — tags: peexe, detect-debug-environment, overlay, 64bits",
          "Known detections: Trojan.Kryptik@AI.87 (Rising), GrayWare/Win32.Wacapew (Antiy), W64.AIDetectMalware (Bkav)",
        ],
      },
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Paths",
        content: [
          "Primary path: C:\\Users\\[user]\\OneDrive\\Pulpit\\ts3client_win64.exe (confirmed in explorer.exe and svchost memory)",
          "Secondary path: C:\\swttools\\flash\\9hjw58usa\\ts3client_win64.exe (obfuscated install location)",
          "svchost.exe (PID 3468) memory shows 60 results with both paths embedded.",
          "explorer.exe (PID 5160) memory shows 651 results including the OneDrive\\Pulpit\\ts3client_win64.exe path.",
          "Disk Drill can recover ts3client_win64.exe from external/USB drives — size 2.62 MB on F: drive (04.05.2025 10:38).",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "USN Journal & File Activity",
        content: [
          "JournalTrace search for 'ts3client' shows full file lifecycle on 04.05.2025 12:43:",
          "ts3client_win64.exe — Security change | Close",
          "ts3client_win64.dll — File create → Data extend → Data extend | File create | Close",
          "ts3client_win64.dll — Rename: old name → Rename: new name → Security change | Close",
          "ts3client_win64.exe — Rename: old name → Rename: new name → Rename: new name | Close",
          "Multiple renames indicate the loader cycling through disguise filenames at runtime.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "Self-Deleting Launcher (apple.exe)",
        content: [
          "A launcher named 'apple.exe' creates and deletes itself immediately — confirmed by USN Journal.",
          "Use JournalTrace to search for 'apple.exe' — it will never be on disk but the journal entries persist.",
          "Browser check: skript.gg appears in browser memory — confirms if the suspect visited the cheat's public page (not necessarily the dashboard).",
        ],
      },
    ],
    indicators: [
      "'skript.gg' in lsass.exe (5 hits — skript.gg, *.skript.gg0)",
      "DPS: !!ts3client_win64.exe!2025/03/19:17:36:07!0! in svchost",
      "ts3client_win64.exe outside Program Files — SHA-256: ac3cd1db...",
      "ts3client_win64.dll (14.4 MB) in same folder as loader",
      "XhLgUana (1 KB config file) alongside loader bundle",
      "explorer.exe memory: C:\\Users\\[user]\\OneDrive\\Pulpit\\ts3client_win64.exe",
      "USN Journal: ts3client_win64.dll create + multiple renames",
      "VirusTotal: 19/72 — Trojan.Kryptik@AI.87",
    ],
    screenshots: [
      { src: "/guides/skript-gg/lsass.png", caption: "lsass.exe (PID 920) — 5 hits: skript.gg (10 chars), *.skript.gg0 (12 chars), skript.gg (18 chars) ×3" },
      { src: "/guides/skript-gg/dps-svchost.png", caption: "svchost.exe DPS — !!ts3client_win64.exe!2025/03/19:17:36:07!0! at base 0x179cd6a3000" },
      { src: "/guides/skript-gg/svchost-paths.png", caption: "svchost.exe (PID 3468) — 60 results showing OneDrive\\Pulpit\\ts3client_win64.exe and swttools\\flash path" },
      { src: "/guides/skript-gg/explorer.png", caption: "explorer.exe (PID 5160) — 651 results, highlighted: C:\\Users\\natan\\OneDrive\\Pulpit\\ts3client_win64.exe" },
      { src: "/guides/skript-gg/journal.png", caption: "JournalTrace — ts3client_win64.exe + .dll file create and rename events on 04.05.2025 12:43" },
      { src: "/guides/skript-gg/disk-drill.png", caption: "Disk Drill recovery — ts3client_win64.exe (2.62 MB) found on external F: drive, 04.05.2025" },
      { src: "/guides/skript-gg/folder.png", caption: "Loader bundle: ts3client_win64.dll (14,793 KB) + ts3client_win64.exe (2,693 KB) + XhLgUana (1 KB)" },
      { src: "/guides/skript-gg/virustotal.png", caption: "VirusTotal: 19/72 vendors — Trojan.Kryptik@AI.87, GrayWare/Win32.Wacapew, Malicious (high Confidence)" },
    ],
    notes:
      "The TS3 disguise is convincing if the suspect also has legitimate TeamSpeak installed. Always verify path — real TS3 files live in Program Files, not OneDrive or swttools. The 14.4 MB DLL is the most unique artifact — legitimate TS3 DLLs are much smaller.",
  },
  macho: {
    overview:
      "MachoCheats (machocheats.com) uses Yb6ul.exe (also named mc.exe) extracted from a WinRAR self-extracting archive into a Rar$EXa*.rartemp folder. Memory hits confirm 43 results in lsass.exe and 18 in svchost.exe. The cheat injects libcurl.dll and fivem-internal.dll into FiveM. Browser memory (Brave/Chrome) exposes the full panel URL and Cloudflare auth tokens. Numbered DLLs (40bdab0/1/2.dll) drop to %Temp%.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes — Yb6ul.exe / mc.exe",
        content: [
          "File: Yb6ul.exe (also distributed as mc.exe) — Size: 3,398,656 bytes (3.24 MB)",
          "SHA-1: 3c8491311c8f2436632745b35a6990bef5c43699",
          "RAR extraction folder contains Yb6ul (68,590 KB / 68.5 MB full payload) — confirms the launcher unpacks a large cheat payload.",
          "Prefetch: YB6UL.EXE-B5CDC43C.pf (8 KB) — 25.03.2025 13:14 — confirms execution date.",
          "libcurl.dll — Size: 7,518,736 bytes (7.17 MB) — SHA-1: 7eb00498b77d3c5bb75c85e7252fddca983dacb9 — bundled HTTP library.",
          "fivem-internal.dll — injected into FiveM_GTAProcess.exe to hook game functions.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — lsass.exe",
        content: [
          "Scan lsass.exe for 'machocheats.com' — confirmed: 43 results across base addresses 0x27d41252000, 0x27d41287000, 0x27d412a8000, 0x27d41800000, 0x27d4183a000, 0x27d41923000, 0x27d41954000.",
          "Hit variants: machocheats.com0Y0 (18 chars), machocheats.com (15 chars), *.machocheats.com0 (18 chars), machocheats.com (30 chars).",
          "The '0Y0' and '*.domain0' patterns are TLS certificate artifacts — definitively flag encoded domain strings.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — svchost.exe (DNS)",
        content: [
          "Scan svchost.exe for 'machocheats.com' — confirmed: 18 results (30 chars) plus 'machocheats' (22 chars) and 'machocheats' (11 chars, partial).",
          "Base addresses include: 0x1864e78000, 0x1ff7b413000, 0x1ff7b42b000, 0x1ff7b494000, 0x1ff7bd13000, 0x1ff7bf43000, 0x1ff7bf64000.",
          "A second svchost scan for 'yb6ul' exposes the full WinRAR device path: \\\\?\\GLOBALROOT\\device\\harddiskvolume3\\users\\natan\\appdata\\local\\temp\\rar$exa12580.22977.rartemp\\yb6ul.exe (210 chars, 7 results).",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "WinRAR Temp Extraction",
        content: [
          "MachoCheats extracts via WinRAR SFX into %Temp%\\Rar$EXa[random].rartemp\\.",
          "Folder contains: Yb6ul (Application, 68,590 KB) — confirmed in Rar$EXa6220.5626.rartemp (12.03.2025 10:37).",
          "svchost.exe memory (PID 3540) shows the full device path to both Rar$EXa12580.22977.rartemp and Rar$EXa6220.5626.rartemp.",
          "USN Journal shows multiple Yb6ul.exe entries in rapid sequence — confirms extraction and execution cycle.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "DLL Drops",
        content: [
          "40bdab0.dll, 40bdab1.dll, 40bdab2.dll — numbered DLLs dropped to C:\\AppData\\Local\\Temp — 10.5 KB each — 11.05.2025 14:24.",
          "These numbered DLLs are intermediate injection stubs — all three appear simultaneously.",
          "fivem-internal.dll — injected into FiveM_GTAProcess.exe to achieve in-process hooking.",
          "libcurl.dll (7.17 MB, SHA-1: 7eb00498...) — bundled alongside Yb6ul.exe for HTTPS communication to machocheats.com.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Browser Memory — Brave/Chrome",
        content: [
          "Scan brave.exe or chrome.exe for 'machocheats.com' — confirmed: 167 results in Brave.",
          "Full dashboard URLs: https://machocheats.com/web/home/, https://machocheats.com/favicon.ico, https://machocheats.com/web/menu.png, https://machocheats.com/web/loader.png.",
          "Cloudflare clearance: .machocheats.comhttps://machocheats.comcf_clearance/ and cf_clearance20 cookies visible.",
          "Base64 auth token: [\"HAAAABcAAABodHRwczovL21hY2hvY2hlYXRzLmNvbQA=\",false,0]httpsmachocheats.com — confirms active dashboard login.",
          "167 browser hits combined with 43 lsass hits is a definitive detection.",
        ],
      },
    ],
    indicators: [
      "Yb6ul.exe / mc.exe — SHA-1: 3c8491311c8f... | 3,398,656 bytes",
      "machocheats.com in lsass.exe (43 hits — 0Y0 and *.domain0 TLS variants)",
      "machocheats.com in svchost.exe (18 hits, base addresses 0x1ff7bf43000 etc.)",
      "svchost memory — Rar$EXa*.rartemp\\yb6ul.exe full device path (7 results, 210 chars)",
      "brave.exe — 167 hits: machocheats.com/web/home/, cf_clearance, base64 auth token",
      "40bdab0/1/2.dll in %Temp% (10.5 KB each, numbered sequence)",
      "fivem-internal.dll injected into FiveM_GTAProcess.exe",
      "Prefetch: YB6UL.EXE-B5CDC43C.pf (8 KB)",
    ],
    screenshots: [
      { src: "/guides/macho/lsass.png", caption: "lsass.exe (PID 860) — 43 hits: machocheats.com0Y0, *.machocheats.com0, machocheats.com" },
      { src: "/guides/macho/svchost-dns.png", caption: "svchost.exe (PID 2944) — 18 hits: machocheats.com (30 chars), machocheats (22/11 chars)" },
      { src: "/guides/macho/svchost-path.png", caption: "svchost.exe (PID 3540) — 7 hits showing full \\\\GLOBALROOT\\...\\rar$exa12580.rartemp\\yb6ul.exe path" },
      { src: "/guides/macho/brave.png", caption: "brave.exe (PID 916) — 167 hits: machocheats.com/web/home/, cf_clearance, base64 auth token JSON" },
      { src: "/guides/macho/rartemp.png", caption: "Rar$EXa6220.5626.rartemp — Yb6ul (Application) 68,590 KB — 12.03.2025 10:37" },
      { src: "/guides/macho/dll-drops.png", caption: "40bdab0/1/2.dll — C:\\AppData\\Local\\Temp — 10.5 KB each — 11.05.2025 14:24" },
      { src: "/guides/macho/prefetch.png", caption: "YB6UL.EXE-B5CDC43C.pf (8 KB) — 25.03.2025 13:14 + YB6UL.EXE in PrefetchParser file list" },
    ],
    notes:
      "The combination of 43 lsass hits + 18 svchost hits + 167 browser hits is essentially impossible to fake. The fivem-internal.dll name is the most incriminating single artifact — no legitimate software drops a DLL with that name.",
  },
  unicord: {
    overview:
      "Unicord (identified as 'Unicore' in lsass memory) uses build.exe (19 MB) as its loader and connects to vps-b7a1164f.vps.ovh.net. The loader path is C:\\Users\\[user]\\OneDrive\\Pulpit\\loaders\\build.exe. lsass.exe shows a single 'Unicore Software, Inc.' certificate string (22 chars). The inpoutx64.sys kernel driver drops to %Temp% and self-deletes — used for hardware-level memory access. Two prefetch entries (CEBE3EA0 and A682532D) confirm multiple execution instances.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes — build.exe",
        content: [
          "File: build.exe — Size: 19,094,628 bytes (18.2 MB)",
          "SHA-256: abc43e9dd40572b1bf1164fb9007bce0c47b5364eaa900fd3cb129e5bad178cb",
          "SHA-1: 10670d690076971e39bf393a184486477ce5d95e",
          "MD5: 0855c5f455e5204cd018bc93abc77a11",
          "DPS: !!build.exe!2024/11/07:13:29:48!0! | PcaSVC: 0x227e000",
          "Loader path: C:\\Users\\[user]\\OneDrive\\Pulpit\\loaders\\build.exe",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — svchost.exe (DNS)",
        content: [
          "Scan svchost.exe for 'vps-b7a1164f.vps.ovh.net' — confirmed: 14+ results (48 chars each) all at base address 0x2b86a12900.",
          "OVH VPS hostname pattern confirms the cheat's server is a rented VPS — not a named domain, making it harder to block.",
          "All hits share the same base address (0x2b86a12900) indicating a single large memory-mapped DNS cache region.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — lsass.exe",
        content: [
          "Scan lsass.exe for 'Unicore' — confirmed: 1 result — 'Unicore Software, Inc.' (22 chars) at base 0x7ff8637a0000.",
          "This is a code-signing certificate publisher string embedded in the loader binary — confirms the binary is signed by 'Unicore Software, Inc.'.",
          "lsass processes certificate chains during code signing verification — the string persists in memory after execution.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "inpoutx64.sys Kernel Driver",
        content: [
          "inpoutx64.sys drops to C:\\Users\\[user]\\AppData\\Local\\Temp and immediately self-deletes — confirmed by USN Journal.",
          "Journal pattern: File create → Data extend | File create → Data extend | File create | Close → File delete | Close.",
          "inpoutx64.sys is a legitimate hardware I/O driver that cheats misuse for kernel-level memory reads bypassing anti-cheat.",
          "Its presence + self-delete in %Temp% is a strong indicator — legitimate uses install it to System32, not Temp.",
          "Multiple instances were observed: creates/deletes at 09.02.2024 21:08 and again at 21:17.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Prefetch & Program Compatibility Assistant",
        content: [
          "Prefetch: BUILD.EXE-CEBE3EA0.pf (21 KB) and BUILD.EXE-A682532D.pf (21 KB) — both 14.05.2025 18:28/27 — two separate execution contexts.",
          "Two different prefetch hashes suggest build.exe was run from two different paths or at different times.",
          "Program Compatibility Assistant (Event 17) logged in Event Viewer — Application-Experience → Asystent zgodności programów.",
          "Event detail: Plik wykonywalny: C:\\Users\\natan\\OneDrive\\Pulpit\\loaders\\build.exe | Program rozpoznawania nazw: ObsoleteShellApi — confirms exact loader path.",
          "177 PCA events total — the specific event at 14.05.2025 18:28:07 matches the prefetch timestamp exactly.",
        ],
      },
    ],
    indicators: [
      "build.exe — SHA-256: abc43e9d... | 19,094,628 bytes | DPS: 2024/11/07:13:29:48",
      "'vps-b7a1164f.vps.ovh.net' in svchost.exe (14+ hits, 48 chars, base 0x2b86a12900)",
      "'Unicore Software, Inc.' in lsass.exe (1 hit, 22 chars, base 0x7ff8637a0000)",
      "inpoutx64.sys in %Temp% — create + delete cycle in USN Journal",
      "Prefetch: BUILD.EXE-CEBE3EA0.pf + BUILD.EXE-A682532D.pf (two instances, 21 KB each)",
      "Event Viewer PCA Event 17: C:\\Users\\natan\\OneDrive\\Pulpit\\loaders\\build.exe",
    ],
    screenshots: [
      { src: "/guides/unicord/svchost.png", caption: "svchost.exe (2500) — 14+ results for vps-b7a1164f.vps.ovh.net (48 chars, base 0x2b86a12900)" },
      { src: "/guides/unicord/lsass.png", caption: "lsass.exe — 1 result: 'Unicore Software, Inc.' (22 chars) at base 0x7ff8637a0000" },
      { src: "/guides/unicord/journal-driver.png", caption: "JournalTrace — inpoutx64.sys create + delete cycle in C:\\Users\\kubula\\AppData\\Local\\Temp" },
      { src: "/guides/unicord/pca-event.png", caption: "Event Viewer PCA Event 17 — C:\\Users\\natan\\OneDrive\\Pulpit\\loaders\\build.exe (14.05.2025 18:28:07)" },
      { src: "/guides/unicord/prefetch.png", caption: "BUILD.EXE-CEBE3EA0.pf + BUILD.EXE-A682532D.pf (21 KB each) — 14.05.2025 18:28/27" },
    ],
    notes:
      "The 'Unicore Software, Inc.' lsass string is the single most unique indicator — no legitimate software uses that publisher name. Combined with inpoutx64.sys self-deletion in Temp and the OVH VPS DNS hit, this is a definitive detection.",
  },
  redengine: {
    overview:
      "RedEngine distributes its cheat as public.zip and uses Chaga.exe as the loader. DNS hits for falcon.redengine.eu appear 46 times in svchost.exe; the panel domain panel.redengine.net/auth/login appears 247 times in Chrome memory. Windows Defender detects the loader as Trojan:Win64/ZusyIrfn. Artifacts include imgui.ini and settings.cook in the GTA V directory.",
    sections: [
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — svchost.exe (DNS)",
        content: [
          "Scan svchost.exe (DNS client) for 'falcon.redengine.eu' — confirmed: 46 results.",
          "The high count (46 DNS entries) indicates repeated API polling during the session.",
          "Also check for 'redengine.eu' as a shorter variant — may appear in additional memory regions.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — Chrome",
        content: [
          "Scan chrome.exe memory for 'panel.redengine.net' — confirmed: 247 results.",
          "Full URL: panel.redengine.net/auth/login — the login page for the RedEngine cheat panel.",
          "247 hits indicates the tab was open or the URL was cached across multiple Chrome memory regions.",
          "Even if the tab is closed, Chrome retains URL fragments in memory until restart.",
        ],
      },
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader — Chaga.exe",
        content: [
          "RedEngine loader is named Chaga.exe — distributed inside public.zip.",
          "Windows Defender detection: Trojan:Win64/ZusyIrfn — triggers on the loader binary.",
          "Check if Defender quarantined Chaga.exe — quarantine log confirms it was executed.",
          "public.zip is the distribution archive — check Downloads folder and USN Journal for 'public.zip' and 'Chaga.exe'.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "File Artifacts",
        content: [
          "imgui.ini — dropped into the GTA V root or working directory. ImGui is the cheat's UI framework.",
          "settings.cook — RedEngine settings file, dropped alongside imgui.ini.",
          "Both files indicate the cheat's UI was initialized and the user ran it at least once.",
          "Check the GTA V install directory and %AppData% for these files.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "Defender & Antivirus Evidence",
        content: [
          "Windows Defender detection name: Trojan:Win64/ZusyIrfn — specific to Chaga.exe.",
          "Check Windows Security history (Event Viewer → Windows Defender) for the detection timestamp.",
          "If Defender was disabled during the session, check Security event log for 'Antivirus protection turned off' events.",
          "A Defender quarantine entry for Chaga.exe is definitive evidence even if the file is deleted.",
        ],
      },
    ],
    indicators: [
      "'falcon.redengine.eu' in svchost.exe DNS — 46 hits",
      "'panel.redengine.net/auth/login' in chrome.exe — 247 hits",
      "Chaga.exe — Windows Defender: Trojan:Win64/ZusyIrfn",
      "public.zip in Downloads — Chaga.exe extracted from it",
      "imgui.ini + settings.cook in GTA V directory",
      "USN Journal: public.zip and Chaga.exe entries",
    ],
    screenshots: [
      { src: "/guides/redengine/svchost-dns.png", caption: "svchost.exe — 46 hits for falcon.redengine.eu" },
      { src: "/guides/redengine/chrome.png", caption: "chrome.exe — 247 hits for panel.redengine.net/auth/login" },
      { src: "/guides/redengine/defender.png", caption: "Windows Defender: Trojan:Win64/ZusyIrfn — Chaga.exe detection" },
      { src: "/guides/redengine/folder.png", caption: "public.zip extract — Chaga.exe loader + imgui.ini + settings.cook" },
      { src: "/guides/redengine/journal.png", caption: "USN Journal — Chaga.exe and public.zip file activity" },
    ],
    notes:
      "The 247 Chrome memory hits for panel.redengine.net/auth/login are extremely distinctive — no legitimate software generates that pattern. Combined with the 46 DNS hits for falcon.redengine.eu, this is a definitive positive even if all files are deleted.",
  },
  gosth: {
    overview:
      "Gosth distributes launcher.exe (< 1 MB) from cdn.gosth.ltd. DNS resolves to 131.196.198.x (bbhost.com.br range). The launcher injects into FiveM and leaves a prefetch entry (LAUNCHER.EXE-983BC85D.pf) and GUID-named .tmp files in AppData\\Local\\Temp. DiagTrack (Windows telemetry) can be used to catch the injection at runtime.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Launcher & Distribution",
        content: [
          "File: launcher.exe — Size: less than 1 MB — unusually small for an executable.",
          "Distribution URL: https://cdn.gosth.ltd/launcher.exe — direct download link.",
          "Check browser history and Chrome memory for 'cdn.gosth.ltd' or 'gosth.ltd'.",
          "USN Journal entry for 'launcher.exe' in Downloads folder confirms the download.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "DNS Resolution",
        content: [
          "Gosth servers resolve to the 131.196.198.0/24 range — hosted by bbhost.com.br (Brazilian hosting).",
          "Scan svchost.exe (DNS) for 'gosth.ltd' or 'cdn.gosth.ltd' to confirm recent resolution.",
          "The bbhost.com.br IP range is non-standard for legitimate software — flag any DNS hits in this range.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Prefetch",
        content: [
          "Prefetch entry: LAUNCHER.EXE-983BC85D.pf — created when launcher.exe was executed.",
          "The hash suffix 983BC85D identifies this specific launcher binary.",
          "PrefetchParser will show execution time, run count, and files/directories accessed.",
          "Even if launcher.exe is deleted, the prefetch file persists in C:\\Windows\\Prefetch\\.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: ".tmp GUID Files",
        content: [
          "Gosth drops GUID-named .tmp files in %LocalAppData%\\Temp (e.g. {A3B2F1C0-...}.tmp).",
          "These files are created during injection and may persist after the cheat exits.",
          "Search %LocalAppData%\\Temp for recently created GUID-format .tmp files.",
          "Correlate the creation timestamp with the prefetch execution time for confirmation.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "DiagTrack Detection Method",
        content: [
          "DiagTrack (Windows Connected User Experiences and Telemetry service) logs process injection events.",
          "Check DiagTrack logs in C:\\ProgramData\\Microsoft\\Diagnosis\\ETLLogs\\AutoLogger\\ for launcher.exe activity.",
          "DiagTrack captures process start, module load, and inter-process injection — all triggered by Gosth.",
          "This method catches Gosth even when all other artifacts are cleaned, as DiagTrack logs are not user-writable.",
        ],
      },
    ],
    indicators: [
      "launcher.exe — Size < 1 MB — from cdn.gosth.ltd",
      "DNS: gosth.ltd resolves to 131.196.198.x (bbhost.com.br)",
      "Prefetch: LAUNCHER.EXE-983BC85D.pf in C:\\Windows\\Prefetch\\",
      "GUID-named .tmp files in %LocalAppData%\\Temp",
      "DiagTrack ETL logs — launcher.exe process injection event",
      "Chrome/browser memory: 'cdn.gosth.ltd' or 'gosth.ltd'",
    ],
    screenshots: [
      { src: "/guides/gosth/process-monitor.png", caption: "Process Monitor — launcher.exe process tree and injection" },
      { src: "/guides/gosth/prefetch.png", caption: "PrefetchParser — LAUNCHER.EXE-983BC85D.pf execution record" },
      { src: "/guides/gosth/tmp-files.png", caption: "AppData\\Local\\Temp — GUID-named .tmp files from Gosth" },
      { src: "/guides/gosth/diagtrack.png", caption: "DiagTrack ETL logs — launcher.exe injection captured" },
      { src: "/guides/gosth/dns.png", caption: "svchost.exe DNS — gosth.ltd resolved to 131.196.198.x range" },
    ],
    notes:
      "Gosth's small launcher size (< 1 MB) is distinctive — most legit executables of similar function are larger. The DiagTrack ETL approach is the most forensically sound method as those logs cannot be deleted by the suspect without admin privileges and detectable event log gaps.",
  },
  "mr-cheat": {
    overview:
      "Mr.Cheat (www.mrcheat.cc) uses Loader.exe (6.45 MB, VMProtect-protected) distributed via a WinRAR SFX archive. The loader folder includes libcrypto-1_1-x64.dll, libssl-1_1-x64.dll, and VMProtectSDK64.dll — a VMProtect anti-analysis bundle. svchost.exe (DNS) shows 82 results across four domains: api2.mrcheat-api.ir, api-mrcheat-api.ir, api-de.mrcheat.cc, and p.mrcheat.cc. VirusTotal: 4/72 — Trojan.Malware (MaxSecure), MALICIOUS (DeepInstinct).",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes — Loader.exe",
        content: [
          "File: Loader.exe — Size: 6,758,912 bytes (6.45 MB)",
          "SHA-256: f654aee2790133ae6c07d4b27366389f27fde081de431b353e23c597a23dc522",
          "SHA-1: 5c568ed13cae97ab5bb20fbe3e70032d610c4f2f",
          "MD5: 21471de6e3b37c0be6e69f8aeec35bb0",
          "DPS: !!Loader.exe!2025/02/08:08:47:19!0! | PcaSVC: 0x67b000",
          "VirusTotal Creation Time: 2025-02-08 08:47:19 UTC — matches DPS timestamp exactly.",
          "Compiler: MSVC C++ 19.36 (Visual Studio 2022 17.6) + .NET v4.0.30319 — mixed native/managed loader.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "VMProtect Bundle",
        content: [
          "Loader folder contains 4 files: Loader.exe, libcrypto-1_1-x64.dll (3,418,112 bytes), libssl-1_1-x64.dll (683,520 bytes), VMProtectSDK64.dll (119,296 bytes).",
          "VMProtectSDK64.dll confirms the loader uses VMProtect — a commercial packer that virtualizes code to resist reverse engineering and AV detection.",
          "libcrypto + libssl are OpenSSL 1.1.x DLLs for encrypted HTTPS communication to mrcheat-api.ir endpoints.",
          "The bundle is extracted from a RAR SFX archive into %Temp%\\Rar$EXa8956.3302.rartemp\\Loader.exe.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "Memory String Indicators — svchost.exe (DNS)",
        content: [
          "Scan svchost.exe for 'mrcheat' — confirmed: 82 results across base addresses 0x13bc8c24000, 0x13bc8c41000, 0x13bc8c52000, 0x13bc8c93000.",
          "Domain variants found: api2.mrcheat-api.ir (38 chars), api-mrcheat-api.ir (36 chars), api-de.mrcheat.cc (34 chars), p.mrcheat.cc (24 chars).",
          "The .ir domains (Iranian TLD) for the API are distinctive — api2.mrcheat-api.ir and api-mrcheat-api.ir are definitively Mr.Cheat infrastructure.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "USN Journal & Rename Artifact",
        content: [
          "JournalTrace shows Loader.exe created in 3 different Rar$EXa temp folders on 01.06.2025 (15:07, 15:12, 15:13).",
          "At 15:13:19: Loader.exe renamed from Rar$DRa5872.40858.rartemp → C:\\Users\\xxx\\Desktop (Rename: old name → new name).",
          "The rename to Desktop confirms the suspect moved Loader.exe to a more accessible location after extraction.",
          "Prefetch: LOADER.EXE-EF633D1F.pf (44 KB) — 01.06.2025 15:07 — created immediately after first extraction.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "explorer.exe Memory",
        content: [
          "explorer.exe (PID 4872) — 101 results including WPF window handle: HwndWrapper[Loader.exe;;7c7295c7-dfe6-41d5-86da-8ae012eb6318].",
          "JSON application entry: AppId: Loader.exe | AppPath: C:\\Users\\xxx\\AppData\\Local\\Temp\\Rar$EXa8956.3302.rartemp\\Loader.exe — full extraction path visible.",
          "Process list string in memory includes: FiveM, FiveM_DumpServer, FiveM_ROSLauncher, Loader.exe, RPMDaemon.exe, Discord — confirms cheat was running alongside FiveM.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "VirusTotal",
        content: [
          "VirusTotal: 4/72 vendors — SHA-256: f654aee2790133ae6c07d4b27366389f27fde081de431b353e23c597a23dc522.",
          "DeepInstinct: MALICIOUS | MaxSecure: Trojan.Malware.337876670.susgen | Fortinet: PossibleThreat | Trapmine: Suspicious.low.ml.score.",
          "Tags: peexe, 64bits, assembly. The low detection count (4/72) reflects VMProtect obfuscation evading most AV engines.",
        ],
      },
    ],
    indicators: [
      "Loader.exe — SHA-256: f654aee2... | 6,758,912 bytes | DPS: 2025/02/08:08:47:19",
      "VMProtectSDK64.dll in loader bundle — confirms VMProtect anti-analysis protection",
      "api2.mrcheat-api.ir + api-de.mrcheat.cc in svchost.exe DNS (82 hits, 4 domains)",
      "libcrypto-1_1-x64.dll + libssl-1_1-x64.dll alongside loader",
      "Prefetch: LOADER.EXE-EF633D1F.pf (44 KB) — 01.06.2025 15:07",
      "USN Journal: Loader.exe in 3 Rar temp folders + rename to Desktop",
      "explorer.exe: HwndWrapper[Loader.exe;;...] + JSON AppPath in memory",
      "VirusTotal 4/72 — Trojan.Malware.337876670.susgen (MaxSecure), MALICIOUS (DeepInstinct)",
    ],
    screenshots: [
      { src: "/guides/mr-cheat/loader-ui.png", caption: "MR.CHEAT LOADER UI — Login screen with activation code prompt, www.mrcheat.cc" },
      { src: "/guides/mr-cheat/svchost-dns.png", caption: "svchost.exe (1656) — 82 hits: api2.mrcheat-api.ir, api-de.mrcheat.cc, p.mrcheat.cc" },
      { src: "/guides/mr-cheat/journal.png", caption: "JournalTrace — Loader.exe in Rar$EXa temp folders + rename to Desktop (01.06.2025)" },
      { src: "/guides/mr-cheat/explorer.png", caption: "explorer.exe — 101 results: HwndWrapper[Loader.exe], JSON AppPath, FiveM process list" },
      { src: "/guides/mr-cheat/folder.png", caption: "Loader bundle: Loader.exe (6,758,912 B) + libcrypto + libssl + VMProtectSDK64.dll" },
      { src: "/guides/mr-cheat/virustotal.png", caption: "VirusTotal 4/72 — DeepInstinct: MALICIOUS | MaxSecure: Trojan.Malware.337876670.susgen" },
    ],
    notes:
      "VMProtectSDK64.dll is the single most distinctive artifact — no legitimate software ships VMProtect as a standalone SDK DLL to end-user machines. The .ir API domains (mrcheat-api.ir) are exclusively Mr.Cheat infrastructure and will not appear on any legitimate system.",
  },
  "bang-service": {
    overview:
      "Bang Service is a FiveM trigger bot that disguises its executable as 'Bang Keyboardtweak.exe' — masquerading as a legitimate keyboard customization utility. The file is 26 MB (oversized for a keyboard tool) and uses a PE overlay for payload packing. VirusTotal: 3/63 (low detection). Prefetch: BANG KEYBOARDTWEAK.EXE-A6E9D712.pf (43.7 KB) confirms execution. DPS entry timestamps first run at 2026/01/17:15:07:07.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes — Bang Keyboardtweak.exe",
        content: [
          "File: Bang Keyboardtweak.exe — Size: 26,681 KB (26.06 MB) — C:\\Users\\oemer\\Downloads\\",
          "SHA-256: 9ee8d3d053d3891c480dd591cbf54fbfd336d976d61fe38d705ad22873f02144",
          "SHA-1: d104cf065faa850b6ab85fb5f3dd8aa8d6be6e4b",
          "MD5: f3cb443429e61e19e310115831374f36",
          "DPS: !!Bang Keyboardtweak.exe!2026/01/17:15:07:07!0! | PcaSVC: 0x5d000",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "PE Overlay & VirusTotal",
        content: [
          "VirusTotal: 3/63 — Bkav Pro: W64.AIDetectMalware | DeepInstinct: MALICIOUS | SecureAge: Malicious.",
          "Tags: peexe, overlay, 64bits — the 'overlay' tag indicates data appended past the PE structure (common in custom-packed payloads).",
          "Low detection (3/63) combined with the overlay packing means most AV engines miss it entirely — rely on behavioral analysis and prefetch/DPS evidence.",
          "File name 'Keyboardtweak' is deliberately chosen to look like a legitimate PC utility and avoid suspicion in process lists.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "Prefetch",
        content: [
          "Prefetch: BANG KEYBOARDTWEAK.EXE-A6E9D712.pf (43.7 KB) — C:\\Windows\\prefetch — 27.01.2026 15:59.",
          "Prefetch confirms the exact path and execution timestamp — even if the executable is deleted.",
          "Everything search for 'Bang Ke' shows both the executable (26,681 KB in Downloads) and the prefetch (44 KB) with matching 27.01.2026 15:59 timestamps.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "Size Check — Keyboard Tool Disguise",
        content: [
          "Legitimate keyboard customization utilities are typically 1–5 MB at most. Bang Keyboardtweak.exe is 26 MB — immediately suspicious.",
          "The 'BANG' prefix in the prefetch name (all-caps) and the overlay structure reveal the real nature of the file.",
          "Check Downloads folder for any executable named 'Keyboardtweak', 'Bang', or variants.",
          "Always hash-verify: SHA-256 9ee8d3d0... is exclusively Bang Service — no legitimate keyboard software shares this hash.",
        ],
      },
    ],
    indicators: [
      "Bang Keyboardtweak.exe — SHA-256: 9ee8d3d0... | 26,681 KB | C:\\Downloads\\",
      "DPS: !!Bang Keyboardtweak.exe!2026/01/17:15:07:07!0! | PcaSVC: 0x5d000",
      "Prefetch: BANG KEYBOARDTWEAK.EXE-A6E9D712.pf (43.7 KB) — 27.01.2026 15:59",
      "VirusTotal PE overlay tag + 3/63 — DeepInstinct: MALICIOUS",
      "26 MB executable disguised as keyboard utility",
    ],
    screenshots: [
      { src: "/guides/bang-service/virustotal.png", caption: "VirusTotal 3/63 — SHA-256: 9ee8d3d0... | Bang Keyboardtweak.exe | 26.06 MB | overlay tag" },
      { src: "/guides/bang-service/prefetch.png", caption: "BANG KEYBOARDTWEAK.EXE-A6E9D712.pf (43.7 KB) — C:\\Windows\\prefetch — 27.01.2026 15:59" },
      { src: "/guides/bang-service/everything.png", caption: "Everything — Bang Keyboardtweak.exe (26,681 KB) + prefetch (44 KB) — 27.01.2026 15:59" },
    ],
    notes:
      "Bang Service relies almost entirely on the 'innocent' filename to avoid detection — the PE overlay packing evades most AV. The 26 MB size for a 'keyboard tweak' tool is the fastest check. If the suspect has this file or its prefetch entry, the case is closed.",
  },
  flyside: {
    overview:
      "Flyside disguises its loader as cmd.exe — but at 15.97 MB vs the real cmd.exe at ~250 KB, the size mismatch is immediately obvious. VirusTotal: 35/72 detections under the 'Tedy' trojan family. CrowdStrike: 100% malicious confidence. The loader runs as a console application, connects to a server via HWID authentication, and prompts 'register/login'. BAM/DAM confirms execution from C:\\Users\\natan\\OneDrive\\Pulpit\\loaders\\cmd.exe. No memory hits in lsass, DNS, or FiveM process — detection relies entirely on file artifacts.",
    sections: [
      {
        icon: <Hash className="h-4 w-4" />,
        title: "Loader Hashes — cmd.exe",
        content: [
          "File: cmd.exe (cmd.exe disguise) — Size: 15.97 MB (16,352 KB) — C:\\Users\\natan\\OneDrive\\Pulpit\\loaders\\cmd.exe",
          "SHA-256: 01939a2b6ac191c4afb03884c0e6f172c2332c4e4bf4f516718b585541dd31c4",
          "SHA-1: f13dc363a3fb62b541bff427459b2430c4816bc9",
          "MD5: 7d17ddd6ddaa754437bb73bf3810c2bf",
          "Real cmd.exe (System32) is ~250 KB — 16 MB is 64× larger, an immediate red flag.",
          "Path: OneDrive\\Pulpit\\loaders\\ — legitimate cmd.exe is always in C:\\Windows\\System32\\.",
        ],
      },
      {
        icon: <ShieldAlert className="h-4 w-4" />,
        title: "VirusTotal — Tedy Trojan Family",
        content: [
          "VirusTotal: 35/72 vendors — SHA-256: 01939a2b6ac191c4afb03884c0e6f172c2332c4e4bf4f516718b585541dd31c4.",
          "Popular threat label: trojan.tedy/misc | Family labels: tedy, misc.",
          "CrowdStrike: Win/malicious_confidence_100% (W) — maximum confidence.",
          "Key detections: AhnLab: Malware/Win.Tedy.C5750501 | BitDefender/Emsisoft/eScan/GData: Gen:Variant.Tedy.756512 | Cynet: Malicious (score:100) | Elastic: Malicious (high Confidence).",
          "Tags: peexe, idle, checks-disk-space, 64bits, spreader, detect-debug-environment — 'spreader' tag confirms lateral movement or secondary payload delivery.",
        ],
      },
      {
        icon: <Terminal className="h-4 w-4" />,
        title: "Console Loader UI",
        content: [
          "Flyside runs as a console application — opens a black cmd-style window.",
          "Startup sequence: 'Attempting to retrieve connection...' → 'Successfully connected to the server!' → 'HWID not linked with any account' → 'What do you want (register/login):'",
          "HWID-locked authentication confirms this is a subscription cheat that binds to hardware ID.",
          "If seen in process list as cmd.exe but opening a custom HWID login prompt — immediately flag.",
        ],
      },
      {
        icon: <Eye className="h-4 w-4" />,
        title: "BAM/DAM & LastActivityView",
        content: [
          "BAM/DAM confirms: \\Device\\HarddiskVolume3\\Users\\natan\\OneDrive\\Pulpit\\loaders\\cmd.exe — Date Last Executed: 17.05.2025, 21:08:20.",
          "UserAssist also logs: C:\\Users\\natan\\OneDrive\\Pulpit\\loaders\\cmd.exe — Date Last Used: 17.05.2025, 21:08:18.",
          "LastActivityView: cmd.exe — C:\\Users\\natan\\OneDrive\\Pulpit\\cmd.exe — Data Source: C:\\WINDOWS\\Prefetch\\CMD.EXE-164AA4BE.pf.",
          "Three independent forensic sources (BAM, UserAssist, Prefetch) all confirm the same non-System32 cmd.exe execution.",
        ],
      },
      {
        icon: <List className="h-4 w-4" />,
        title: "USN Journal & BAM Parser",
        content: [
          "USN Journal — cmd.exe rename events on 17.05.2025 19:07:19: 'Rename: new name' and 'Rename: new name | Close' at USN 35634139568/648.",
          "Stream change events at 19:07:23 (USN 35634141456/536) — indicates ADS (Alternate Data Streams) modification, used for metadata hiding.",
          "Delete event: cmd.exe deleted at 17.05.2025 18:59:57 — prior version removed before new one was placed.",
          "BAM Parser (Flagged Only): cmd.exe at C:\\Users\\natan\\OneDrive\\Pulpit\\cmd.exe — Not signed — Rules F3, F7 — flagged as suspicious by BAM integrity rules.",
        ],
      },
      {
        icon: <FileSearch className="h-4 w-4" />,
        title: "Prefetch & PrefetchParser",
        content: [
          "Prefetch: CMD.EXE-164AA4BE.pf — C:\\Windows\\Prefetch\\ — confirms cmd.exe from Pulpit path was executed.",
          "PrefetchParser file list shows CMD.EXE at C:\\Users\\natan\\OneDrive\\Pulpit\\cmd.exe (Index 6) alongside legitimate System32\\cmd.exe (Index 172).",
          "Two CMD.EXE prefetch entries from different paths in the same prefetch file is definitively suspicious — System32\\cmd.exe is expected, Pulpit\\cmd.exe is not.",
        ],
      },
    ],
    indicators: [
      "cmd.exe outside System32 — C:\\Users\\[user]\\OneDrive\\Pulpit\\loaders\\ — 15.97 MB vs real ~250 KB",
      "SHA-256: 01939a2b... | CrowdStrike 100% confidence | Tedy trojan family | 35/72 VT",
      "BAM/DAM: \\Device\\HarddiskVolume3\\...\\loaders\\cmd.exe — executed 17.05.2025 21:08:20",
      "Prefetch CMD.EXE-164AA4BE.pf — two cmd.exe paths (System32 + Pulpit) in same PF file",
      "BAM Parser flags: Not signed — Rules F3, F7",
      "USN Journal: cmd.exe rename + Stream change events at 19:07:19-23",
      "Console UI: 'Successfully connected... HWID not linked with any account'",
    ],
    screenshots: [
      { src: "/guides/flyside/bam-parser.png", caption: "BAM Parser — cmd.exe at OneDrive\\Pulpit\\cmd.exe — Not signed — Rules F3, F7 (17.05.2025 19:45:25)" },
      { src: "/guides/flyside/virustotal.png", caption: "VirusTotal 35/72 — Tedy family | CrowdStrike 100% | Cynet 100 | cmd.exe 15.97 MB" },
      { src: "/guides/flyside/console.png", caption: "Flyside console — 'Successfully connected... HWID not linked... register/login'" },
      { src: "/guides/flyside/bam-dam.png", caption: "BAM/DAM + UserAssist — \\loaders\\cmd.exe executed 17.05.2025 21:08:20" },
      { src: "/guides/flyside/prefetch-list.png", caption: "PrefetchParser file list — CMD.EXE at Pulpit\\cmd.exe (Index 6) alongside System32\\cmd.exe" },
      { src: "/guides/flyside/journal.png", caption: "USN Journal — cmd.exe rename + stream change events 17.05.2025 19:07" },
    ],
    notes:
      "The size check is the fastest detection — any cmd.exe over 1 MB that isn't in System32 is a guaranteed flag. The BAM Parser 'Not signed' + F3/F7 rules and the 100% CrowdStrike confidence make this one of the most conclusively detectable cheats.",
  },
};

// ── Types ─────────────────────────────────────────────────────────────────────

interface Reaction {
  helpful: number;
  notHelpful: number;
  mine: boolean | null;
}

interface Comment {
  id: string;
  userId: string;
  userName: string | null;
  userImage: string | null;
  body: string;
  createdAt: string;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function GuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();

  const meta = GUIDE_META[slug];
  const content = GUIDE_CONTENT[slug];

  const [done, setDone] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentInput, setCommentInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [guidePosts, setGuidePosts] = useState<any[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);

  async function loadGuidePosts() {
    setPostsLoading(true);
    try {
      const res = await fetch(`/api/guides/${slug}/posts`);
      if (res.ok) setGuidePosts(await res.json());
    } finally {
      setPostsLoading(false);
    }
  }

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      fetch(`/api/guides/${slug}/progress`).then((r) => r.json()),
      fetch(`/api/guides/${slug}/bookmark`).then((r) => r.json()),
      fetch(`/api/guides/${slug}/reaction`).then((r) => r.json()),
      fetch(`/api/guides/${slug}/comments`).then((r) => r.json()),
    ]).then(([prog, book, rx, cm]) => {
      if (Array.isArray(prog)) setDone(prog.includes(slug));
      if (Array.isArray(book)) setBookmarked(book.includes(slug));
      setReaction(rx);
      if (Array.isArray(cm)) setComments(cm);
    });
    fetch(`/api/guides/${slug}/view`, { method: "POST" });
    loadGuidePosts();
  }, [slug]);

  async function toggleDone() {
    setDone((d) => !d);
    await fetch(`/api/guides/${slug}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ complete: !done }),
    });
  }

  async function toggleBookmark() {
    setBookmarked((b) => !b);
    await fetch(`/api/guides/${slug}/bookmark`, { method: "POST" });
  }

  async function handleReaction(helpful: boolean) {
    const isSame = reaction?.mine === helpful;
    const res = await fetch(`/api/guides/${slug}/reaction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ helpful: isSame ? null : helpful }),
    });
    if (res.ok) setReaction(await res.json());
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentInput.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch(`/api/guides/${slug}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: commentInput.trim() }),
    });
    if (res.ok) {
      const c = await res.json();
      setComments((prev) => [...prev, c]);
      setCommentInput("");
    }
    setSubmitting(false);
  }

  async function deleteComment(id: string) {
    await fetch(`/api/guides/${slug}/comments`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setComments((prev) => prev.filter((c) => c.id !== id));
  }

  if (!meta || !content) {
    return (
      <div className="flex h-full min-h-screen items-center justify-center text-sm text-white/30">
        Guide not found
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-6 py-8 max-w-3xl mx-auto">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-xs text-white/30 hover:text-white/60 transition-colors w-fit"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to How To
      </button>

      {/* Hero banner */}
      <div
        className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br ${meta.bg} p-6`}
      >
        {/* Background: logo image or label watermark */}
        {GUIDE_IMAGES[slug] ? (
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
            <img
              src={GUIDE_IMAGES[slug]}
              alt=""
              className="absolute right-0 top-0 h-full w-1/2 object-cover object-center opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
          </div>
        ) : (
          <div
            className="absolute -right-6 -top-4 select-none text-[9rem] font-black leading-none tracking-tighter opacity-[0.06] pointer-events-none"
            style={{ color: meta.accent }}
          >
            {meta.label}
          </div>
        )}
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div
              className="mb-3 flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-mono w-fit"
              style={{ background: `${meta.accent}15`, color: meta.accent }}
            >
              <Terminal className="h-3.5 w-3.5" />
              {">_"} {meta.title}
            </div>
            <h1 className="text-2xl font-black text-white">{meta.title}</h1>
            <p className="mt-1 text-sm text-white/50 max-w-md">{meta.description}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleBookmark}
              className="rounded-xl border border-white/10 p-2.5 text-white/30 hover:text-yellow-400 transition-colors"
              title={bookmarked ? "Remove bookmark" : "Bookmark"}
            >
              {bookmarked ? (
                <BookmarkCheck className="h-4 w-4 text-yellow-400" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
            <button
              onClick={toggleDone}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium transition-colors"
              style={
                done
                  ? { borderColor: `${meta.accent}40`, color: meta.accent, background: `${meta.accent}10` }
                  : { color: "rgba(255,255,255,0.4)" }
              }
            >
              {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              {done ? "Completed" : "Mark complete"}
            </button>
          </div>
        </div>
      </div>

      {/* Overview */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4">
        <p className="text-sm text-white/60 leading-relaxed">{content.overview}</p>
      </div>

      {/* Sections */}
      <div className="flex flex-col gap-4">
        {content.sections.map((section) => (
          <div
            key={section.title}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
          >
            <div
              className="flex items-center gap-2.5 px-5 py-3 border-b border-white/[0.05]"
              style={{ color: meta.accent }}
            >
              {section.icon}
              <span className="text-sm font-semibold">{section.title}</span>
            </div>
            <ul className="px-5 py-4 space-y-2.5">
              {section.content.map((line, i) => (
                <li key={i} className="flex gap-3 text-sm text-white/55 leading-relaxed">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: meta.accent }} />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Indicators */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
        <div
          className="flex items-center gap-2.5 px-5 py-3 border-b border-white/[0.05]"
          style={{ color: meta.accent }}
        >
          <AlertTriangle className="h-4 w-4" />
          <span className="text-sm font-semibold">Key Indicators</span>
        </div>
        <ul className="px-5 py-4 space-y-2">
          {content.indicators.map((ind, i) => (
            <li key={i} className="flex items-center gap-3 text-sm text-white/60">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: meta.accent }}
              />
              {ind}
            </li>
          ))}
        </ul>
      </div>

      {/* Screenshots */}
      {content.screenshots && content.screenshots.length > 0 && (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
          <div
            className="flex items-center gap-2.5 px-5 py-3 border-b border-white/[0.05]"
            style={{ color: meta.accent }}
          >
            <Eye className="h-4 w-4" />
            <span className="text-sm font-semibold">Evidence Screenshots</span>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {content.screenshots.map((s, i) => (
              <ScreenshotCard key={i} src={s.src} caption={s.caption} />
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {content.notes && (
        <div
          className="rounded-xl border px-5 py-4 text-sm text-white/50 leading-relaxed"
          style={{ borderColor: `${meta.accent}25`, background: `${meta.accent}08` }}
        >
          <span className="font-semibold" style={{ color: meta.accent }}>
            Note:{" "}
          </span>
          {content.notes}
        </div>
      )}

      {/* Reactions */}
      <div className="flex items-center gap-3 pt-2">
        <span className="text-xs text-white/30">Was this guide helpful?</span>
        <button
          onClick={() => handleReaction(true)}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors ${
            reaction?.mine === true
              ? "border-green-500/30 bg-green-500/10 text-green-400"
              : "border-white/10 text-white/40 hover:border-green-500/20 hover:text-green-400"
          }`}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          {reaction?.helpful ?? 0}
        </button>
        <button
          onClick={() => handleReaction(false)}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors ${
            reaction?.mine === false
              ? "border-red-500/30 bg-red-500/10 text-red-400"
              : "border-white/10 text-white/40 hover:border-red-500/20 hover:text-red-400"
          }`}
        >
          <ThumbsDown className="h-3.5 w-3.5" />
          {reaction?.notHelpful ?? 0}
        </button>
      </div>

      {/* Bot-synced Discord posts */}
      {(guidePosts.length > 0 || postsLoading) && (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.05]">
            <div className="flex items-center gap-2.5">
              <svg className="h-4 w-4 text-[#5865f2]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
              </svg>
              <span className="text-sm font-semibold text-white/40">Posted from Discord</span>
              <span className="text-[10px] text-white/20 bg-white/[0.04] border border-white/[0.06] rounded px-1.5 py-0.5">{guidePosts.length}</span>
            </div>
            <button onClick={loadGuidePosts} disabled={postsLoading}
              className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors disabled:opacity-30">
              <RefreshCw className={`h-3.5 w-3.5 ${postsLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
          {postsLoading ? (
            <p className="px-5 py-8 text-center text-sm text-white/25">Loading…</p>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {guidePosts.map((post: any) => (
                <div key={post.id} className="flex gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                  {post.authorAvatar ? (
                    <img src={post.authorAvatar} alt={post.authorName} className="h-8 w-8 rounded-full shrink-0 mt-0.5" />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-[#5865f2]/20 flex items-center justify-center text-xs font-bold text-[#7983f5] shrink-0 mt-0.5">
                      {post.authorName[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white">{post.authorName}</span>
                      <span className="text-[10px] text-white/25">#{post.channelName}</span>
                      <span className="text-[10px] text-white/20">
                        {new Date(post.postedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-white/70 leading-relaxed whitespace-pre-wrap break-words">{post.content}</p>
                    {post.imageUrls?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {post.imageUrls.map((url: string, i: number) => (
                          <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                            <img src={url} alt="" className="rounded-lg max-h-40 max-w-xs object-cover border border-white/10 hover:border-white/20 transition-colors" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Comments */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
        <div className="flex items-center gap-2.5 px-5 py-3 border-b border-white/[0.05] text-white/40">
          <MessageSquare className="h-4 w-4" />
          <span className="text-sm font-semibold">
            {comments.length} Comment{comments.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="px-5 py-4 space-y-4">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-3 group">
              {c.userImage ? (
                <img src={c.userImage} alt="" className="h-7 w-7 rounded-full shrink-0" />
              ) : (
                <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white/50 shrink-0">
                  {c.userName?.[0]?.toUpperCase() ?? "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-white/70">{c.userName ?? "Unknown"}</span>
                  <span className="text-[10px] text-white/25">{relativeTime(c.createdAt)}</span>
                  <button
                    onClick={() => deleteComment(c.id)}
                    className="ml-auto opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-sm text-white/50 mt-1 break-words leading-relaxed">{c.body}</p>
              </div>
            </div>
          ))}

          <form onSubmit={submitComment} className="flex gap-2 pt-2">
            <input
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Add a comment…"
              className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-white/25 outline-none focus:border-white/20"
            />
            <button
              type="submit"
              disabled={!commentInput.trim() || submitting}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-white/50 hover:text-white transition-colors disabled:opacity-30"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
