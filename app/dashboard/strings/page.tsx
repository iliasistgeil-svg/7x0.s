"use client";

import { useEffect, useState } from "react";
import { Binary, Download, FileText, FileCode2, Search } from "lucide-react";

interface StringFile {
  name: string;
  size: number;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "json") return <FileCode2 className="h-4 w-4 text-yellow-400" />;
  return <FileText className="h-4 w-4 text-green-400" />;
}

export default function StringsPage() {
  const [files, setFiles] = useState<StringFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/strings")
      .then((r) => r.json())
      .then((d) => setFiles(d.files ?? []))
      .finally(() => setLoading(false));
  }, []);

  async function handleDownload(name: string) {
    setDownloading(name);
    try {
      const res = await fetch(
        `/api/strings/download/${encodeURIComponent(name)}`,
      );
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(null);
    }
  }

  const filtered = files.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-6 px-6 py-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-500/20 bg-green-500/10">
          <Binary className="h-5 w-5 text-green-400" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Strings</h1>
          <p className="text-xs text-white/40">
            Download string analysis references
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
        <input
          type="text"
          placeholder="Search files…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-9 pr-4 text-sm text-white placeholder:text-white/30 outline-none focus:border-white/20"
        />
      </div>

      {/* File list */}
      <div className="rounded-xl border border-white/10 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-white/30">
            Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-sm text-white/30">
            No files found
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {filtered.map((file) => (
              <li
                key={file.name}
                className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors"
              >
                {fileIcon(file.name)}
                <span className="flex-1 truncate text-sm text-white/80">
                  {file.name}
                </span>
                <span className="shrink-0 text-xs text-white/30">
                  {formatBytes(file.size)}
                </span>
                <button
                  onClick={() => handleDownload(file.name)}
                  disabled={downloading === file.name}
                  className="shrink-0 flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/60 transition-colors hover:border-green-500/30 hover:bg-green-500/10 hover:text-green-400 disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  {downloading === file.name ? "…" : "Download"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!loading && (
        <p className="text-xs text-white/20 text-right">
          {filtered.length} of {files.length} file
          {files.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
