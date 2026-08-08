"use client";

import { useState, useCallback } from "react";
import {
  FileSearch,
  Upload,
  Copy,
  Check,
  AlertTriangle,
  ShieldAlert,
  Info,
  ChevronDown,
  ChevronUp,
  Download,
  X,
  Cpu,
  ImageIcon,
  FileCode2,
  Archive,
  FileText,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import type {
  PEInfo,
  SectionInfo,
  ImageInfo,
} from "@/app/api/file-analysis/route";

// ── Types ─────────────────────────────────────────────────────────────────────

interface FileTypeInfo {
  mime: string;
  description: string;
  extension: string;
  category: string;
  magic: string;
}

interface AnalysisResult {
  name: string;
  size: number;
  lastModified: number;
  mimeType: string;
  fileType: FileTypeInfo;
  magicBytes: string;
  hashes: { md5: string; sha1: string; sha256: string };
  entropy: number;
  peInfo: PEInfo | null;
  imageInfo: ImageInfo | null;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function entropyMeta(e: number): { label: string; color: string; bar: string } {
  if (e < 4)
    return {
      label: "Low (plaintext)",
      color: "text-emerald-400",
      bar: "bg-emerald-500",
    };
  if (e < 6.5)
    return {
      label: "Normal (compiled)",
      color: "text-blue-400",
      bar: "bg-blue-500",
    };
  if (e < 7.5)
    return {
      label: "High (compressed?)",
      color: "text-amber-400",
      bar: "bg-amber-500",
    };
  return {
    label: "Very High (packed/encrypted)",
    color: "text-red-400",
    bar: "bg-red-500",
  };
}

function categoryIcon(cat: string) {
  switch (cat) {
    case "executable":
      return <Cpu className="h-5 w-5 text-amber-400" />;
    case "image":
      return <ImageIcon className="h-5 w-5 text-sky-400" />;
    case "archive":
      return <Archive className="h-5 w-5 text-purple-400" />;
    case "script":
      return <FileCode2 className="h-5 w-5 text-green-400" />;
    case "document":
      return <FileText className="h-5 w-5 text-blue-400" />;
    default:
      return <HelpCircle className="h-5 w-5 text-white/40" />;
  }
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function HashRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: string | null;
  onCopy: (v: string, k: string) => void;
}) {
  const isCopied = copied === label;
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <span className="flex-1 break-all font-mono text-xs text-white/70">
          {value}
        </span>
        <button
          onClick={() => onCopy(value, label)}
          className="shrink-0 rounded-md p-1.5 text-white/30 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          {isCopied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}

function Badge({
  children,
  color = "white",
}: {
  children: React.ReactNode;
  color?: "white" | "blue" | "amber" | "red" | "green" | "sky";
}) {
  const cls: Record<string, string> = {
    white: "border-white/10 bg-white/[0.05] text-white/60",
    blue: "border-blue-500/20 bg-blue-500/10 text-blue-300",
    amber: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    red: "border-red-500/20 bg-red-500/10 text-red-300",
    green: "border-green-500/20 bg-green-500/10 text-green-300",
    sky: "border-sky-500/20 bg-sky-500/10 text-sky-300",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${cls[color]}`}
    >
      {children}
    </span>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/30">
        {title}
      </h3>
      {children}
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-t border-white/[0.04] py-2 first:border-t-0 first:pt-0">
      <span className="w-40 shrink-0 text-sm text-white/30">{label}</span>
      <span className="flex-1 text-sm font-medium text-white/80">{value}</span>
    </div>
  );
}

// ── Sections table ─────────────────────────────────────────────────────────────

function SectionsTable({ sections }: { sections: SectionInfo[] }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? sections : sections.slice(0, 6);

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.02]">
              {["Name", "RVA", "VSize", "RSize", "Entropy", "Flags"].map(
                (h) => (
                  <th
                    key={h}
                    className="px-3 py-2.5 text-left font-semibold uppercase tracking-widest text-white/30"
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {shown.map((s, i) => {
              const em = entropyMeta(s.entropy);
              return (
                <tr
                  key={i}
                  className="border-t border-white/[0.04] hover:bg-white/[0.02]"
                >
                  <td className="px-3 py-2.5 font-mono font-semibold text-white/80">
                    {s.name || "(unnamed)"}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-white/50">
                    {s.virtualAddressHex}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-white/50">
                    {formatBytes(s.virtualSize)}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-white/50">
                    {formatBytes(s.sizeOfRawData)}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`font-mono ${em.color}`}>
                      {s.entropy.toFixed(3)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {s.characteristicsFlags.map((f) => (
                        <Badge key={f}>{f}</Badge>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {sections.length > 6 && (
        <button
          onClick={() => setExpanded((x) => !x)}
          className="mt-2 flex items-center gap-1.5 text-xs text-white/30 transition-colors hover:text-white/60"
        >
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
          {expanded ? "Show less" : `Show ${sections.length - 6} more sections`}
        </button>
      )}
    </div>
  );
}

// ── Analysis results ──────────────────────────────────────────────────────────

function AnalysisResults({
  result,
  onReset,
}: {
  result: AnalysisResult;
  onReset: () => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const [aiVerdict, setAiVerdict] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const em = entropyMeta(result.entropy);
  const pe = result.peInfo;
  const img = result.imageInfo;

  async function fetchAiVerdict() {
    setAiLoading(true);
    setAiError(null);
    setAiVerdict(null);
    try {
      const res = await fetch("/api/file-analysis/ai-verdict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "AI verdict failed");
      setAiVerdict(data.verdict);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Unexpected error");
    } finally {
      setAiLoading(false);
    }
  }

  function handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  function exportReport() {
    const lines: string[] = [
      "═══════════════════════════════════════════════════════",
      "                  7x0.site — File Analysis Report",
      "═══════════════════════════════════════════════════════",
      "",
      "FILE OVERVIEW",
      `  Name       : ${result.name}`,
      `  Size       : ${formatBytes(result.size)} (${result.size.toLocaleString()} bytes)`,
      `  Modified   : ${result.lastModified ? new Date(result.lastModified).toUTCString() : "Unknown"}`,
      `  Type       : ${result.fileType.description}`,
      `  MIME       : ${result.mimeType}`,
      `  Magic      : ${result.magicBytes}`,
      `  Entropy    : ${result.entropy} / 8.0  (${em.label})`,
      "",
      "HASHES",
      `  MD5    : ${result.hashes.md5}`,
      `  SHA1   : ${result.hashes.sha1}`,
      `  SHA256 : ${result.hashes.sha256}`,
    ];

    if (pe?.valid) {
      lines.push(
        "",
        "PE HEADER",
        `  Format           : ${pe.format}`,
        `  Architecture     : ${pe.machine}`,
        `  Compile Date     : ${pe.compileDate}`,
        `  Linker Version   : ${pe.linkerVersion}`,
        `  Entry Point      : ${pe.entryPointRVA}`,
        `  Image Base       : ${pe.imageBase}`,
        `  Subsystem        : ${pe.subsystem}`,
        `  COFF Flags       : ${pe.characteristicsFlags.join(", ")}`,
        `  DLL Flags        : ${pe.dllCharacteristicsFlags.join(", ")}`,
        `  Sections         : ${pe.numberOfSections}`,
        `  Overlay          : ${pe.overlaySize > 0 ? formatBytes(pe.overlaySize) : "None"}`,
        `  Likely Packed    : ${pe.isLikelyPacked ? "YES (high entropy + few imports)" : "No"}`,
        "",
        "SECTIONS",
        ...pe.sections.map(
          (s) =>
            `  ${(s.name || "(unnamed)").padEnd(10)} RVA=${s.virtualAddressHex}  VSize=${formatBytes(s.virtualSize).padEnd(10)} Entropy=${s.entropy.toFixed(3)}`,
        ),
        "",
        "IMPORTED DLLs",
        ...pe.importedDlls.map((d) => `  ${d}`),
      );
    }

    if (img) {
      lines.push(
        "",
        "IMAGE METADATA",
        `  Format     : ${img.format}`,
        `  Dimensions : ${img.width} × ${img.height} px`,
        ...(img.bitDepth ? [`  Bit Depth  : ${img.bitDepth}`] : []),
        ...(img.colorType ? [`  Color Type : ${img.colorType}`] : []),
        ...(img.dpi ? [`  DPI        : ${img.dpi.x} × ${img.dpi.y}`] : []),
        ...(img.animated
          ? [`  Animated   : Yes (${img.frameCount} frames)`]
          : []),
        ...(img.comments ? img.comments.map((c) => `  Metadata   : ${c}`) : []),
      );
    }

    lines.push("", `Generated: ${new Date().toUTCString()}`, "");

    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analysis_${result.name.replace(/[^a-z0-9._-]/gi, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {categoryIcon(result.fileType.category)}
          <span className="truncate font-semibold text-white">
            {result.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchAiVerdict}
            disabled={aiLoading}
            className="flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-400 transition-colors hover:border-purple-500/50 hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {aiLoading ? (
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-purple-400 border-t-transparent" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {aiLoading ? "Analyzing…" : "Ask AI"}
          </button>
          <button
            onClick={exportReport}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/50 transition-colors hover:border-white/20 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/50 transition-colors hover:border-white/20 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            New File
          </button>
        </div>
      </div>

      {/* Overview */}
      <SectionCard title="File Overview">
        <MetaRow
          label="File Name"
          value={<span className="break-all font-mono">{result.name}</span>}
        />
        <MetaRow
          label="Size"
          value={`${formatBytes(result.size)} (${result.size.toLocaleString()} bytes)`}
        />
        <MetaRow
          label="Last Modified"
          value={
            result.lastModified
              ? new Date(result.lastModified).toUTCString()
              : "Unknown"
          }
        />
        <MetaRow
          label="Detected Type"
          value={
            <span className="flex items-center gap-2">
              {result.fileType.description}
              <Badge color="blue">{result.fileType.category}</Badge>
            </span>
          }
        />
        <MetaRow
          label="MIME Type"
          value={
            <span className="font-mono text-white/60">{result.mimeType}</span>
          }
        />
        <MetaRow
          label="Magic Bytes"
          value={
            <span className="font-mono text-white/60">{result.magicBytes}</span>
          }
        />
        <MetaRow
          label="Entropy"
          value={
            <div className="flex items-center gap-3">
              <span className={`font-mono ${em.color}`}>
                {result.entropy} / 8.0
              </span>
              <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className={`h-full ${em.bar} rounded-full`}
                  style={{ width: `${(result.entropy / 8) * 100}%` }}
                />
              </div>
              <span className={`text-xs ${em.color}`}>{em.label}</span>
            </div>
          }
        />
      </SectionCard>

      {/* Hashes */}
      <SectionCard title="Cryptographic Hashes">
        <div className="space-y-2">
          <HashRow
            label="MD5"
            value={result.hashes.md5}
            copied={copied}
            onCopy={handleCopy}
          />
          <HashRow
            label="SHA1"
            value={result.hashes.sha1}
            copied={copied}
            onCopy={handleCopy}
          />
          <HashRow
            label="SHA256"
            value={result.hashes.sha256}
            copied={copied}
            onCopy={handleCopy}
          />
        </div>
      </SectionCard>

      {/* PE Info */}
      {pe && (
        <>
          {!pe.valid ? (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              PE parse error: {pe.error}
            </div>
          ) : (
            <>
              {/* Warnings */}
              {(pe.isLikelyPacked || pe.overlaySize > 0) && (
                <div className="space-y-2">
                  {pe.isLikelyPacked && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-sm text-amber-400">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <span className="font-semibold">
                          Likely packed / obfuscated.
                        </span>{" "}
                        High entropy section(s) detected with very few imports —
                        a common indicator of packed executables or loaders.
                      </div>
                    </div>
                  )}
                  {pe.overlaySize > 0 && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-sm text-amber-400">
                      <Info className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <span className="font-semibold">Overlay detected:</span>{" "}
                        {formatBytes(pe.overlaySize)} of data after the last
                        section. This may be an appended payload, certificate,
                        or archive.
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* PE Header */}
              <SectionCard title="PE Header">
                <MetaRow
                  label="Format"
                  value={
                    <span className="font-mono">
                      <Badge color="blue">{pe.format}</Badge>
                    </span>
                  }
                />
                <MetaRow
                  label="Architecture"
                  value={`${pe.machine} (${pe.machineHex})`}
                />
                <MetaRow
                  label="Compile Timestamp"
                  value={
                    <span>
                      {pe.compileDate}{" "}
                      <span className="ml-2 font-mono text-white/30">
                        ({pe.compileTimestamp})
                      </span>
                    </span>
                  }
                />
                <MetaRow label="Linker Version" value={pe.linkerVersion} />
                <MetaRow
                  label="Entry Point (RVA)"
                  value={
                    <span className="font-mono text-amber-400">
                      {pe.entryPointRVA}
                    </span>
                  }
                />
                <MetaRow
                  label="Image Base"
                  value={<span className="font-mono">{pe.imageBase}</span>}
                />
                <MetaRow label="Subsystem" value={pe.subsystem} />
                <MetaRow
                  label="Size of Image"
                  value={formatBytes(pe.sizeOfImage)}
                />
                <MetaRow
                  label="Stored Checksum"
                  value={
                    <span className="font-mono">
                      {pe.checksumStored === 0 ? (
                        <span className="text-white/30">
                          0x00000000 (not set)
                        </span>
                      ) : (
                        `0x${pe.checksumStored.toString(16).toUpperCase().padStart(8, "0")}`
                      )}
                    </span>
                  }
                />
              </SectionCard>

              {/* Characteristics */}
              <SectionCard title="Characteristics">
                <div className="mb-3">
                  <p className="mb-2 text-xs text-white/40">COFF Flags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {pe.characteristicsFlags.length > 0 ? (
                      pe.characteristicsFlags.map((f) => (
                        <Badge key={f} color="sky">
                          {f}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-white/30">None</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs text-white/40">
                    DLL Characteristics
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {pe.dllCharacteristicsFlags.length > 0 ? (
                      pe.dllCharacteristicsFlags.map((f) => (
                        <Badge key={f} color="green">
                          {f}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-white/30">None</span>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/[0.04] pt-3">
                  <Badge color={pe.hasExports ? "amber" : "white"}>
                    Exports: {pe.hasExports ? "Yes" : "No"}
                  </Badge>
                  <Badge color={pe.hasResources ? "sky" : "white"}>
                    Resources: {pe.hasResources ? "Yes" : "No"}
                  </Badge>
                  <Badge color={pe.hasDebug ? "green" : "white"}>
                    Debug: {pe.hasDebug ? "Yes" : "No"}
                  </Badge>
                  <Badge color={pe.hasTLS ? "amber" : "white"}>
                    TLS: {pe.hasTLS ? "Yes" : "No"}
                  </Badge>
                  <Badge color={pe.hasRelocations ? "white" : "amber"}>
                    Relocations: {pe.hasRelocations ? "Yes" : "No"}
                  </Badge>
                </div>
              </SectionCard>

              {/* Sections */}
              <SectionCard title={`Sections (${pe.sections.length})`}>
                <SectionsTable sections={pe.sections} />
              </SectionCard>

              {/* Imports */}
              {pe.importedDlls.length > 0 && (
                <SectionCard
                  title={`Imported DLLs (${pe.importedDlls.length})`}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {pe.importedDlls.map((dll) => (
                      <span
                        key={dll}
                        className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-white/60"
                      >
                        {dll}
                      </span>
                    ))}
                  </div>
                </SectionCard>
              )}
            </>
          )}
        </>
      )}

      {/* Image Info */}
      {img && (
        <SectionCard title="Image Metadata">
          <MetaRow label="Format" value={img.format} />
          <MetaRow
            label="Dimensions"
            value={`${img.width} × ${img.height} px`}
          />
          {img.bitDepth != null && (
            <MetaRow label="Bit Depth" value={`${img.bitDepth}-bit`} />
          )}
          {img.colorType && (
            <MetaRow label="Color Type" value={img.colorType} />
          )}
          {img.channels != null && (
            <MetaRow label="Channels" value={img.channels} />
          )}
          {img.hasAlpha != null && (
            <MetaRow label="Has Alpha" value={img.hasAlpha ? "Yes" : "No"} />
          )}
          {img.interlaced != null && (
            <MetaRow label="Interlaced" value={img.interlaced ? "Yes" : "No"} />
          )}
          {img.colorSpace && (
            <MetaRow label="Color Space" value={img.colorSpace} />
          )}
          {img.compression && (
            <MetaRow label="Compression" value={img.compression} />
          )}
          {img.dpi && (
            <MetaRow label="DPI" value={`${img.dpi.x} × ${img.dpi.y}`} />
          )}
          {img.animated && (
            <MetaRow
              label="Animated"
              value={`Yes — ${img.frameCount ?? "?"} frames`}
            />
          )}
          {img.comments && img.comments.length > 0 && (
            <MetaRow
              label="Embedded Text"
              value={
                <div className="space-y-1">
                  {img.comments.map((c, i) => (
                    <p key={i} className="font-mono text-xs text-white/50">
                      {c}
                    </p>
                  ))}
                </div>
              }
            />
          )}
        </SectionCard>
      )}

      {/* AI Verdict */}
      {aiError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {aiError}
        </div>
      )}
      {aiVerdict && (
        <div className="rounded-2xl border border-purple-500/20 bg-purple-500/[0.04] p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-400" />
            <h3 className="text-xs font-semibold uppercase tracking-widest text-purple-400">
              AI Verdict
            </h3>
          </div>
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-white/70">
            {aiVerdict}
          </pre>
        </div>
      )}
    </div>
  );
}

// ── Upload zone ───────────────────────────────────────────────────────────────

function UploadZone({ onFile }: { onFile: (f: File) => void }) {
  const [dragging, setDragging] = useState(false);

  const pick = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) onFile(file);
    };
    input.click();
  }, [onFile]);

  return (
    <div
      onClick={pick}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-16 text-center transition-all ${
        dragging
          ? "border-blue-500/50 bg-blue-500/[0.06]"
          : "border-white/10 bg-white/[0.01] hover:border-white/20 hover:bg-white/[0.03]"
      }`}
    >
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors ${
          dragging
            ? "border-blue-500/30 bg-blue-500/15"
            : "border-white/10 bg-white/[0.04]"
        }`}
      >
        <Upload
          className={`h-6 w-6 ${dragging ? "text-blue-400" : "text-white/30"}`}
        />
      </div>
      <div>
        <p className="text-base font-semibold text-white/70">
          {dragging ? "Drop to analyze" : "Drop a file here or click to select"}
        </p>
        <p className="mt-1.5 text-sm text-white/30">
          EXE, DLL, PNG, JPEG, ZIP, and more · Max 50 MB
        </p>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function FileAnalysisPage() {
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setAnalyzing(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/file-analysis", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Analysis failed");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "An unexpected error occurred");
    } finally {
      setAnalyzing(false);
    }
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10">
          <FileSearch className="h-5 w-5 text-purple-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">File Analysis</h1>
          <p className="text-sm text-white/40">
            Deep inspection of PE executables, images, archives, and more
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-auto shrink-0 hover:text-red-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Loading */}
      {analyzing && (
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.05] p-4 text-sm text-blue-400">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          Analyzing file — computing hashes and parsing structure…
        </div>
      )}

      {/* Upload or Results */}
      {!result && !analyzing && <UploadZone onFile={handleFile} />}

      {result && (
        <AnalysisResults
          result={result}
          onReset={() => {
            setResult(null);
            setError(null);
          }}
        />
      )}
    </div>
  );
}
