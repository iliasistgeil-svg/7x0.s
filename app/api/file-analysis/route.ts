import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import crypto from "node:crypto";

const MAX_SIZE = 50 * 1024 * 1024; // 50 MB

// ── Entropy ──────────────────────────────────────────────────────────────────

function calculateEntropy(buf: Buffer): number {
  const freq = new Array(256).fill(0);
  for (const b of buf) freq[b]++;
  const len = buf.length;
  let entropy = 0;
  for (const f of freq) {
    if (f === 0) continue;
    const p = f / len;
    entropy -= p * Math.log2(p);
  }
  return parseFloat(entropy.toFixed(4));
}

// ── RVA → file offset ────────────────────────────────────────────────────────

interface SectionRaw {
  virtualAddress: number;
  virtualSize: number;
  pointerToRawData: number;
  sizeOfRawData: number;
}

function rvaToOffset(rva: number, sections: SectionRaw[]): number {
  for (const s of sections) {
    if (
      rva >= s.virtualAddress &&
      rva < s.virtualAddress + Math.max(s.virtualSize, s.sizeOfRawData)
    ) {
      return rva - s.virtualAddress + s.pointerToRawData;
    }
  }
  return -1;
}

// ── File type detection ──────────────────────────────────────────────────────

type FileCategory =
  | "executable"
  | "image"
  | "archive"
  | "document"
  | "script"
  | "unknown";

interface FileTypeInfo {
  mime: string;
  description: string;
  extension: string;
  category: FileCategory;
  magic: string;
}

function detectFileType(buf: Buffer, filename: string): FileTypeInfo {
  const ext = (filename.split(".").pop() ?? "").toLowerCase();

  if (buf.length >= 2 && buf[0] === 0x4d && buf[1] === 0x5a)
    return {
      mime: "application/vnd.microsoft.portable-executable",
      description: "Windows PE Executable",
      extension: ext,
      category: "executable",
      magic: "4D 5A (MZ)",
    };
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  )
    return {
      mime: "image/png",
      description: "PNG Image",
      extension: "png",
      category: "image",
      magic: "89 50 4E 47 (‌PNG)",
    };
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)
    return {
      mime: "image/jpeg",
      description: "JPEG Image",
      extension: "jpg",
      category: "image",
      magic: "FF D8 FF (JPEG)",
    };
  if (buf.length >= 6 && buf.toString("ascii", 0, 6) === "GIF87a")
    return {
      mime: "image/gif",
      description: "GIF Image (87a)",
      extension: "gif",
      category: "image",
      magic: "GIF87a",
    };
  if (buf.length >= 6 && buf.toString("ascii", 0, 6) === "GIF89a")
    return {
      mime: "image/gif",
      description: "GIF Image (89a)",
      extension: "gif",
      category: "image",
      magic: "GIF89a",
    };
  if (buf.length >= 2 && buf[0] === 0x42 && buf[1] === 0x4d)
    return {
      mime: "image/bmp",
      description: "BMP Image",
      extension: "bmp",
      category: "image",
      magic: "42 4D (BM)",
    };
  if (
    buf.length >= 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  )
    return {
      mime: "image/webp",
      description: "WebP Image",
      extension: "webp",
      category: "image",
      magic: "52 49 46 46 (RIFF/WEBP)",
    };
  if (
    buf.length >= 4 &&
    buf[0] === 0x50 &&
    buf[1] === 0x4b &&
    buf[2] === 0x03 &&
    buf[3] === 0x04
  )
    return {
      mime: "application/zip",
      description: "ZIP Archive",
      extension: "zip",
      category: "archive",
      magic: "50 4B 03 04 (ZIP)",
    };
  if (
    buf.length >= 7 &&
    buf.toString("ascii", 0, 4) === "Rar!" &&
    buf[4] === 0x1a
  )
    return {
      mime: "application/vnd.rar",
      description: "RAR Archive",
      extension: "rar",
      category: "archive",
      magic: "52 61 72 21 (Rar!)",
    };
  if (
    buf.length >= 6 &&
    buf[0] === 0x37 &&
    buf[1] === 0x7a &&
    buf[2] === 0xbc &&
    buf[3] === 0xaf
  )
    return {
      mime: "application/x-7z-compressed",
      description: "7-Zip Archive",
      extension: "7z",
      category: "archive",
      magic: "37 7A BC AF (7z)",
    };
  if (buf.length >= 4 && buf.toString("ascii", 0, 4) === "%PDF")
    return {
      mime: "application/pdf",
      description: "PDF Document",
      extension: "pdf",
      category: "document",
      magic: "25 50 44 46 (%PDF)",
    };
  if (
    buf.length >= 8 &&
    buf
      .slice(0, 8)
      .equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))
  )
    return {
      mime: "application/msword",
      description: "Microsoft Office / OLE2",
      extension: ext,
      category: "document",
      magic: "D0 CF 11 E0 (OLE2)",
    };
  if (
    buf.length >= 4 &&
    buf[0] === 0x7f &&
    buf[1] === 0x45 &&
    buf[2] === 0x4c &&
    buf[3] === 0x46
  )
    return {
      mime: "application/x-elf",
      description: "ELF Executable (Linux/Unix)",
      extension: ext,
      category: "executable",
      magic: "7F 45 4C 46 (ELF)",
    };

  const scriptMap: Record<string, FileTypeInfo> = {
    lua: {
      mime: "text/x-lua",
      description: "Lua Script",
      extension: "lua",
      category: "script",
      magic: "(text)",
    },
    js: {
      mime: "text/javascript",
      description: "JavaScript",
      extension: "js",
      category: "script",
      magic: "(text)",
    },
    ts: {
      mime: "text/typescript",
      description: "TypeScript",
      extension: "ts",
      category: "script",
      magic: "(text)",
    },
    ps1: {
      mime: "text/x-powershell",
      description: "PowerShell Script",
      extension: "ps1",
      category: "script",
      magic: "(text)",
    },
    bat: {
      mime: "text/x-batch",
      description: "Windows Batch Script",
      extension: "bat",
      category: "script",
      magic: "(text)",
    },
    vbs: {
      mime: "text/vbscript",
      description: "VBScript",
      extension: "vbs",
      category: "script",
      magic: "(text)",
    },
    py: {
      mime: "text/x-python",
      description: "Python Script",
      extension: "py",
      category: "script",
      magic: "(text)",
    },
    txt: {
      mime: "text/plain",
      description: "Plain Text",
      extension: "txt",
      category: "script",
      magic: "(text)",
    },
    xml: {
      mime: "text/xml",
      description: "XML Document",
      extension: "xml",
      category: "document",
      magic: "(text)",
    },
    json: {
      mime: "application/json",
      description: "JSON Data",
      extension: "json",
      category: "document",
      magic: "(text)",
    },
    dll: {
      mime: "application/vnd.microsoft.portable-executable",
      description: "Windows DLL",
      extension: "dll",
      category: "executable",
      magic: "(check MZ)",
    },
    sys: {
      mime: "application/vnd.microsoft.portable-executable",
      description: "Windows Driver",
      extension: "sys",
      category: "executable",
      magic: "(check MZ)",
    },
  };

  return (
    scriptMap[ext] ?? {
      mime: "application/octet-stream",
      description: "Unknown Binary",
      extension: ext,
      category: "unknown",
      magic:
        buf.length >= 4
          ? (
              buf.slice(0, 4).toString("hex").toUpperCase().match(/../g) ?? []
            ).join(" ")
          : "N/A",
    }
  );
}

// ── PE constants ─────────────────────────────────────────────────────────────

const MACHINE_TYPES: Record<number, string> = {
  0x0000: "Unknown",
  0x014c: "x86 (i386)",
  0x0200: "Itanium (IA-64)",
  0x8664: "x64 (AMD64)",
  0x01c0: "ARM (Thumb)",
  0x01c4: "ARM Thumb-2",
  0xaa64: "ARM64 (AArch64)",
  0x0166: "MIPS R3000",
  0x0266: "MIPS16",
};

const SUBSYSTEMS: Record<number, string> = {
  0: "Unknown",
  1: "Native",
  2: "Windows GUI",
  3: "Windows Console (CUI)",
  5: "OS/2 Console",
  7: "POSIX Console",
  9: "Windows CE GUI",
  10: "EFI Application",
  11: "EFI Boot Service Driver",
  12: "EFI Runtime Driver",
  13: "EFI ROM Image",
  14: "Xbox",
  16: "Windows Boot Application",
};

const COFF_CHARS: [number, string][] = [
  [0x0001, "Relocations stripped"],
  [0x0002, "Executable image"],
  [0x0004, "COFF line numbers stripped"],
  [0x0008, "COFF symbol table stripped"],
  [0x0020, "Large address aware"],
  [0x0100, "32-bit machine"],
  [0x0200, "Debug info stripped"],
  [0x1000, "System file"],
  [0x2000, "DLL"],
];

const DLL_CHARS: [number, string][] = [
  [0x0040, "Dynamic base (ASLR)"],
  [0x0080, "Force integrity"],
  [0x0100, "NX compatible (DEP)"],
  [0x0200, "No isolation"],
  [0x0400, "No SEH"],
  [0x0800, "No bind"],
  [0x1000, "AppContainer"],
  [0x2000, "WDM driver"],
  [0x4000, "Guard CF"],
  [0x8000, "Terminal server aware"],
];

const SECTION_CHARS: [number, string][] = [
  [0x00000020, "Code"],
  [0x00000040, "Initialized Data"],
  [0x00000080, "Uninitialized Data"],
  [0x02000000, "Discardable"],
  [0x10000000, "Shareable"],
  [0x20000000, "Executable"],
  [0x40000000, "Readable"],
  [0x80000000, "Writable"],
];

// ── PE types ─────────────────────────────────────────────────────────────────

export interface SectionInfo {
  name: string;
  virtualAddress: number;
  virtualAddressHex: string;
  virtualSize: number;
  pointerToRawData: number;
  sizeOfRawData: number;
  characteristics: number;
  characteristicsFlags: string[];
  entropy: number;
}

export interface PEInfo {
  valid: boolean;
  error?: string;
  machine: string;
  machineHex: string;
  numberOfSections: number;
  compileTimestamp: number;
  compileDate: string;
  sizeOfOptionalHeader: number;
  characteristics: number;
  characteristicsFlags: string[];
  format: string;
  linkerVersion: string;
  sizeOfCode: number;
  sizeOfInitializedData: number;
  sizeOfUninitializedData: number;
  entryPointRVA: string;
  imageBase: string;
  subsystem: string;
  dllCharacteristics: number;
  dllCharacteristicsFlags: string[];
  sizeOfImage: number;
  sections: SectionInfo[];
  importedDlls: string[];
  hasExports: boolean;
  hasDebug: boolean;
  hasResources: boolean;
  hasTLS: boolean;
  hasRelocations: boolean;
  isLikelyPacked: boolean;
  overlaySize: number;
  checksumStored: number;
}

// ── PE parser ────────────────────────────────────────────────────────────────

function parsePE(buf: Buffer): PEInfo {
  const fail = (error: string): PEInfo => ({ valid: false, error }) as PEInfo;

  if (buf.length < 64) return fail("File too small to be a PE");
  if (buf[0] !== 0x4d || buf[1] !== 0x5a) return fail("Missing MZ signature");

  const eLfaNew = buf.readUInt32LE(0x3c);
  if (eLfaNew + 24 > buf.length) return fail("PE header offset out of bounds");
  if (buf.toString("ascii", eLfaNew, eLfaNew + 4) !== "PE\0\0")
    return fail("Missing PE\\0\\0 signature");

  try {
    const coffBase = eLfaNew + 4;
    const machine = buf.readUInt16LE(coffBase);
    const numberOfSections = buf.readUInt16LE(coffBase + 2);
    const timeDateStamp = buf.readUInt32LE(coffBase + 4);
    const sizeOfOptionalHeader = buf.readUInt16LE(coffBase + 16);
    const characteristics = buf.readUInt16LE(coffBase + 18);

    const optBase = coffBase + 20;
    if (optBase + 2 > buf.length) return fail("Optional header out of bounds");

    const magic = buf.readUInt16LE(optBase);
    const isPE32Plus = magic === 0x20b;
    const format = isPE32Plus ? "PE32+" : "PE32";

    const linkerMajor = buf[optBase + 2];
    const linkerMinor = buf[optBase + 3];
    const sizeOfCode = buf.readUInt32LE(optBase + 4);
    const sizeOfInitializedData = buf.readUInt32LE(optBase + 8);
    const sizeOfUninitializedData = buf.readUInt32LE(optBase + 12);
    const entryPointRVA = buf.readUInt32LE(optBase + 16);
    const sizeOfImage = buf.readUInt32LE(optBase + 56);
    const checksumStored = buf.readUInt32LE(optBase + 64);
    const subsystem = buf.readUInt16LE(optBase + 68);
    const dllCharacteristics = buf.readUInt16LE(optBase + 70);

    let imageBase: string;
    if (isPE32Plus) {
      const lo = buf.readUInt32LE(optBase + 24);
      const hi = buf.readUInt32LE(optBase + 28);
      const full = (BigInt(hi) << 32n) | BigInt(lo);
      imageBase = "0x" + full.toString(16).toUpperCase().padStart(16, "0");
    } else {
      imageBase =
        "0x" +
        buf
          .readUInt32LE(optBase + 28)
          .toString(16)
          .toUpperCase()
          .padStart(8, "0");
    }

    const dataDirBase = isPE32Plus ? optBase + 112 : optBase + 96;
    const getDir = (idx: number) => {
      const off = dataDirBase + idx * 8;
      if (off + 8 > buf.length) return { rva: 0, size: 0 };
      return { rva: buf.readUInt32LE(off), size: buf.readUInt32LE(off + 4) };
    };

    const exportDir = getDir(0);
    const importDir = getDir(1);
    const resourceDir = getDir(2);
    const relocDir = getDir(5);
    const debugDir = getDir(6);
    const tlsDir = getDir(9);

    // Parse sections
    const sectionBase = optBase + sizeOfOptionalHeader;
    const sections: SectionInfo[] = [];

    for (let i = 0; i < Math.min(numberOfSections, 96); i++) {
      const soff = sectionBase + i * 40;
      if (soff + 40 > buf.length) break;

      const nameRaw = buf.slice(soff, soff + 8);
      const nullAt = nameRaw.indexOf(0);
      const name = nameRaw.slice(0, nullAt >= 0 ? nullAt : 8).toString("ascii");
      const virtualSize = buf.readUInt32LE(soff + 8);
      const virtualAddress = buf.readUInt32LE(soff + 12);
      const sizeOfRawData = buf.readUInt32LE(soff + 16);
      const pointerToRawData = buf.readUInt32LE(soff + 20);
      const sectionChars = buf.readUInt32LE(soff + 36);

      let entropy = 0;
      if (sizeOfRawData > 0 && pointerToRawData + sizeOfRawData <= buf.length) {
        entropy = calculateEntropy(
          buf.slice(pointerToRawData, pointerToRawData + sizeOfRawData),
        );
      }

      sections.push({
        name,
        virtualAddress,
        virtualAddressHex:
          "0x" + virtualAddress.toString(16).toUpperCase().padStart(8, "0"),
        virtualSize,
        pointerToRawData,
        sizeOfRawData,
        characteristics: sectionChars,
        characteristicsFlags: SECTION_CHARS.filter(
          ([b]) => (sectionChars & b) !== 0,
        ).map(([, n]) => n),
        entropy,
      });
    }

    // Parse imported DLLs
    const importedDlls: string[] = [];
    if (importDir.rva !== 0) {
      const importOffset = rvaToOffset(importDir.rva, sections);
      if (importOffset >= 0) {
        let descOff = importOffset;
        while (descOff + 20 <= buf.length) {
          const origFirstThunk = buf.readUInt32LE(descOff);
          const nameRVA = buf.readUInt32LE(descOff + 12);
          const firstThunk = buf.readUInt32LE(descOff + 16);
          if (origFirstThunk === 0 && nameRVA === 0 && firstThunk === 0) break;
          if (nameRVA !== 0) {
            const nameOff = rvaToOffset(nameRVA, sections);
            if (nameOff >= 0 && nameOff < buf.length) {
              const end = buf.indexOf(0, nameOff);
              const dllName = buf
                .slice(
                  nameOff,
                  end >= 0 ? Math.min(end, nameOff + 128) : nameOff + 128,
                )
                .toString("ascii");
              if (dllName.length > 0 && dllName.length < 128)
                importedDlls.push(dllName);
            }
          }
          descOff += 20;
          if (importedDlls.length >= 256) break;
        }
      }
    }

    // Overlay detection
    let lastSectionEnd = 0;
    for (const s of sections) {
      const end = s.pointerToRawData + s.sizeOfRawData;
      if (end > lastSectionEnd) lastSectionEnd = end;
    }
    const overlaySize = Math.max(0, buf.length - lastSectionEnd);

    // Packing heuristic
    const highEntropySections = sections.filter((s) => s.entropy > 7.0);
    const isLikelyPacked =
      highEntropySections.length > 0 && importedDlls.length <= 3;

    const compileDate =
      timeDateStamp > 0
        ? new Date(timeDateStamp * 1000).toUTCString()
        : "Epoch / stripped";

    return {
      valid: true,
      machine:
        MACHINE_TYPES[machine] ??
        `Unknown (0x${machine.toString(16).toUpperCase()})`,
      machineHex: "0x" + machine.toString(16).toUpperCase().padStart(4, "0"),
      numberOfSections,
      compileTimestamp: timeDateStamp,
      compileDate,
      sizeOfOptionalHeader,
      characteristics,
      characteristicsFlags: COFF_CHARS.filter(
        ([b]) => (characteristics & b) !== 0,
      ).map(([, n]) => n),
      format,
      linkerVersion: `${linkerMajor}.${linkerMinor}`,
      sizeOfCode,
      sizeOfInitializedData,
      sizeOfUninitializedData,
      entryPointRVA:
        "0x" + entryPointRVA.toString(16).toUpperCase().padStart(8, "0"),
      imageBase,
      subsystem: SUBSYSTEMS[subsystem] ?? `Unknown (${subsystem})`,
      dllCharacteristics,
      dllCharacteristicsFlags: DLL_CHARS.filter(
        ([b]) => (dllCharacteristics & b) !== 0,
      ).map(([, n]) => n),
      sizeOfImage,
      sections,
      importedDlls,
      hasExports: exportDir.rva !== 0,
      hasDebug: debugDir.rva !== 0,
      hasResources: resourceDir.rva !== 0,
      hasTLS: tlsDir.rva !== 0,
      hasRelocations: relocDir.rva !== 0,
      isLikelyPacked,
      overlaySize,
      checksumStored,
    };
  } catch (e) {
    return fail(`Parse error: ${String(e)}`);
  }
}

// ── Image types ───────────────────────────────────────────────────────────────

export interface ImageInfo {
  format: string;
  width: number;
  height: number;
  bitDepth?: number;
  colorType?: string;
  channels?: number;
  hasAlpha?: boolean;
  interlaced?: boolean;
  dpi?: { x: number; y: number };
  animated?: boolean;
  frameCount?: number;
  comments?: string[];
  colorSpace?: string;
  compression?: string;
}

const PNG_COLOR_TYPES: Record<
  number,
  { name: string; channels: number; hasAlpha: boolean }
> = {
  0: { name: "Grayscale", channels: 1, hasAlpha: false },
  2: { name: "Truecolor (RGB)", channels: 3, hasAlpha: false },
  3: { name: "Indexed Color", channels: 1, hasAlpha: false },
  4: { name: "Grayscale + Alpha", channels: 2, hasAlpha: true },
  6: { name: "Truecolor + Alpha (RGBA)", channels: 4, hasAlpha: true },
};

function parsePNG(buf: Buffer): ImageInfo {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const bitDepth = buf[24];
  const colorType = buf[25];
  const interlace = buf[28];
  const colorInfo = PNG_COLOR_TYPES[colorType] ?? {
    name: `Unknown (${colorType})`,
    channels: 0,
    hasAlpha: false,
  };

  let dpi: { x: number; y: number } | undefined;
  let animated = false;
  let frameCount = 1;
  const comments: string[] = [];
  let pos = 8;

  while (pos + 12 <= buf.length) {
    const chunkLen = buf.readUInt32BE(pos);
    const chunkType = buf.toString("ascii", pos + 4, pos + 8);
    if (chunkType === "pHYs" && chunkLen >= 9 && pos + 17 <= buf.length) {
      const px = buf.readUInt32BE(pos + 8);
      const py = buf.readUInt32BE(pos + 12);
      const unit = buf[pos + 16];
      if (unit === 1)
        dpi = { x: Math.round(px * 0.0254), y: Math.round(py * 0.0254) };
    } else if (
      (chunkType === "tEXt" || chunkType === "iTXt") &&
      chunkLen > 0 &&
      pos + 8 + chunkLen <= buf.length
    ) {
      const text = buf.toString("latin1", pos + 8, pos + 8 + chunkLen);
      const nl = text.indexOf("\0");
      if (nl >= 0) {
        const key = text.slice(0, nl);
        const val = text.slice(nl + 1).trim();
        if (val && val.length < 512) comments.push(`${key}: ${val}`);
      }
    } else if (
      chunkType === "acTL" &&
      chunkLen >= 8 &&
      pos + 16 <= buf.length
    ) {
      animated = true;
      frameCount = buf.readUInt32BE(pos + 8);
    } else if (chunkType === "IEND") {
      break;
    }
    pos += 12 + chunkLen;
  }

  return {
    format: "PNG",
    width,
    height,
    bitDepth,
    colorType: colorInfo.name,
    channels: colorInfo.channels,
    hasAlpha: colorInfo.hasAlpha,
    interlaced: interlace !== 0,
    dpi,
    animated,
    frameCount: animated ? frameCount : undefined,
    comments: comments.length > 0 ? comments : undefined,
  };
}

function parseJPEG(buf: Buffer): ImageInfo {
  let width = 0,
    height = 0,
    channels = 0;
  let dpi: { x: number; y: number } | undefined;
  let pos = 2;

  while (pos + 4 <= buf.length) {
    if (buf[pos] !== 0xff) break;
    const marker = buf[pos + 1];
    if (pos + 3 >= buf.length) break;
    const segLen = buf.readUInt16BE(pos + 2);

    if (marker >= 0xc0 && marker <= 0xc3 && pos + 9 < buf.length) {
      height = buf.readUInt16BE(pos + 5);
      width = buf.readUInt16BE(pos + 7);
      channels = buf[pos + 9];
    } else if (
      marker === 0xe0 &&
      segLen >= 16 &&
      pos + 18 <= buf.length &&
      buf.toString("ascii", pos + 4, pos + 9) === "JFIF\0"
    ) {
      const unit = buf[pos + 11];
      const xd = buf.readUInt16BE(pos + 12);
      const yd = buf.readUInt16BE(pos + 14);
      if (unit === 1) dpi = { x: xd, y: yd };
      else if (unit === 2)
        dpi = { x: Math.round(xd * 2.54), y: Math.round(yd * 2.54) };
    }

    pos += 2 + segLen;
  }

  return {
    format: "JPEG",
    width,
    height,
    channels,
    colorSpace:
      channels === 1
        ? "Grayscale"
        : channels === 3
          ? "YCbCr (RGB)"
          : channels === 4
            ? "CMYK"
            : undefined,
    dpi,
  };
}

function parseGIF(buf: Buffer): ImageInfo {
  const width = buf.readUInt16LE(6);
  const height = buf.readUInt16LE(8);
  const packed = buf[10];
  const hasGct = (packed >> 7) & 1;
  const gctSize = hasGct ? Math.pow(2, (packed & 0x07) + 1) : 0;
  let frameCount = 0;
  let pos = 13 + (hasGct ? gctSize * 3 : 0);

  while (pos < buf.length) {
    const intro = buf[pos];
    if (intro === 0x3b) break;
    if (intro === 0x2c) {
      frameCount++;
      pos += 10;
    } else if (intro === 0x21) {
      pos += 2;
      while (pos < buf.length) {
        const sz = buf[pos++];
        if (sz === 0) break;
        pos += sz;
      }
    } else break;
  }

  return {
    format: buf.toString("ascii", 0, 6),
    width,
    height,
    bitDepth: (packed & 0x07) + 1,
    colorType: "Indexed Color",
    animated: frameCount > 1,
    frameCount: frameCount > 1 ? frameCount : undefined,
  };
}

function parseBMP(buf: Buffer): ImageInfo {
  const dibSize = buf.readUInt32LE(14);
  let width = 0,
    height = 0,
    bitDepth = 0;
  if (dibSize === 12 && buf.length >= 26) {
    width = buf.readUInt16LE(18);
    height = buf.readUInt16LE(20);
    bitDepth = buf.readUInt16LE(24);
  } else if (dibSize >= 40 && buf.length >= 30) {
    width = buf.readInt32LE(18);
    height = Math.abs(buf.readInt32LE(22));
    bitDepth = buf.readUInt16LE(28);
  }
  const compressions = [
    "None (BI_RGB)",
    "RLE-8",
    "RLE-4",
    "BITFIELDS",
    "JPEG",
    "PNG",
  ];
  const compIdx = dibSize >= 40 && buf.length >= 34 ? buf.readUInt32LE(30) : 0;

  return {
    format: "BMP",
    width,
    height,
    bitDepth,
    colorType:
      bitDepth === 32
        ? "BGRA"
        : bitDepth === 24
          ? "BGR"
          : bitDepth === 8
            ? "Indexed"
            : `${bitDepth}-bit`,
    compression: compressions[compIdx] ?? "Unknown",
  };
}

function parseWebP(buf: Buffer): ImageInfo {
  const chunkType = buf.length >= 16 ? buf.toString("ascii", 12, 16) : "";
  let width = 0,
    height = 0;
  let animated = false;

  if (chunkType === "VP8 " && buf.length >= 30) {
    width = (buf.readUInt16LE(26) & 0x3fff) + 1;
    height = (buf.readUInt16LE(28) & 0x3fff) + 1;
  } else if (chunkType === "VP8L" && buf.length >= 25 && buf[20] === 0x2f) {
    const bits = buf.readUInt32LE(21);
    width = (bits & 0x3fff) + 1;
    height = ((bits >> 14) & 0x3fff) + 1;
  } else if (chunkType === "VP8X" && buf.length >= 30) {
    const flags = buf[20];
    animated = (flags & 0x02) !== 0;
    width = buf.readUIntLE(24, 3) + 1;
    height = buf.readUIntLE(27, 3) + 1;
  }

  return {
    format: "WebP",
    width,
    height,
    animated,
    colorType:
      chunkType === "VP8L"
        ? "Lossless"
        : chunkType === "VP8X"
          ? "Extended"
          : "Lossy (VP8)",
  };
}

function parseImage(buf: Buffer): ImageInfo | null {
  if (buf[0] === 0x89 && buf[1] === 0x50) return parsePNG(buf);
  if (buf[0] === 0xff && buf[1] === 0xd8) return parseJPEG(buf);
  if (
    buf.length >= 6 &&
    (buf.toString("ascii", 0, 6) === "GIF87a" ||
      buf.toString("ascii", 0, 6) === "GIF89a")
  )
    return parseGIF(buf);
  if (buf[0] === 0x42 && buf[1] === 0x4d) return parseBMP(buf);
  if (
    buf.length >= 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  )
    return parseWebP(buf);
  return null;
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file") as File | null;
  if (!file)
    return NextResponse.json({ error: "No file provided" }, { status: 400 });

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: `File too large — max ${MAX_SIZE / 1024 / 1024} MB` },
      { status: 413 },
    );
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "File is empty" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buf = Buffer.from(bytes);

  const md5 = crypto.createHash("md5").update(buf).digest("hex");
  const sha1 = crypto.createHash("sha1").update(buf).digest("hex");
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");

  const fileType = detectFileType(buf, file.name);
  const entropy = calculateEntropy(buf);
  const magicBytes = (
    buf
      .slice(0, Math.min(16, buf.length))
      .toString("hex")
      .toUpperCase()
      .match(/../g) ?? []
  ).join(" ");

  const peInfo =
    fileType.category === "executable" && buf[0] === 0x4d && buf[1] === 0x5a
      ? parsePE(buf)
      : null;

  const imageInfo = fileType.category === "image" ? parseImage(buf) : null;

  return NextResponse.json({
    name: file.name,
    size: file.size,
    lastModified: file.lastModified,
    mimeType: file.type || fileType.mime,
    fileType,
    magicBytes,
    hashes: { md5, sha1, sha256 },
    entropy,
    peInfo,
    imageInfo,
  });
}
