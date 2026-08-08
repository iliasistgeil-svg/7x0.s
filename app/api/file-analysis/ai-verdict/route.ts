import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const DEFAULT_MODEL =
  process.env.OPENROUTER_MODEL ?? "openai/gpt-oss-120b:free";

const FALLBACKS = [
  "google/gemini-2.0-flash-exp:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "openai/gpt-oss-120b:free",
  "qwen/qwen3-coder:free",
];

function fmt(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1048576).toFixed(2)} MB`;
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body)
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const {
    name,
    size,
    hashes,
    entropy,
    fileType,
    magicBytes,
    peInfo,
    imageInfo,
  } = body;

  // Build a structured prompt from the file metadata
  const lines: string[] = [
    `Analyze this file for FiveM cheat / malware indicators.`,
    ``,
    `FILE INFO`,
    `  Name    : ${name ?? "unknown"}`,
    `  Size    : ${fmt(size ?? 0)} (${(size ?? 0).toLocaleString()} bytes)`,
    `  Type    : ${fileType?.description ?? "Unknown"} [${fileType?.category ?? "?"}]`,
    `  Magic   : ${magicBytes ?? "N/A"}`,
    `  Entropy : ${entropy ?? "?"} / 8.0`,
    ``,
    `HASHES`,
    `  MD5    : ${hashes?.md5 ?? "N/A"}`,
    `  SHA1   : ${hashes?.sha1 ?? "N/A"}`,
    `  SHA256 : ${hashes?.sha256 ?? "N/A"}`,
  ];

  if (peInfo?.valid) {
    lines.push(
      ``,
      `PE HEADER`,
      `  Format         : ${peInfo.format}`,
      `  Architecture   : ${peInfo.machine}`,
      `  Compile Date   : ${peInfo.compileDate}`,
      `  Linker Version : ${peInfo.linkerVersion}`,
      `  Entry Point    : ${peInfo.entryPointRVA}`,
      `  Image Base     : ${peInfo.imageBase}`,
      `  Subsystem      : ${peInfo.subsystem}`,
      `  COFF Flags     : ${peInfo.characteristicsFlags?.join(", ") || "none"}`,
      `  DLL Flags      : ${peInfo.dllCharacteristicsFlags?.join(", ") || "none"}`,
      `  Has Exports    : ${peInfo.hasExports}`,
      `  Has TLS        : ${peInfo.hasTLS}`,
      `  Has Debug      : ${peInfo.hasDebug}`,
      `  Has Relocs     : ${peInfo.hasRelocations}`,
      `  Overlay        : ${peInfo.overlaySize > 0 ? fmt(peInfo.overlaySize) : "none"}`,
      `  Likely Packed  : ${peInfo.isLikelyPacked}`,
    );

    if (peInfo.sections?.length) {
      lines.push(``, `SECTIONS`);
      for (const s of peInfo.sections) {
        lines.push(
          `  ${(s.name || "(unnamed)").padEnd(10)} RVA=${s.virtualAddressHex}  VSize=${fmt(s.virtualSize).padEnd(10)} Entropy=${s.entropy?.toFixed(3)}  Flags=[${s.characteristicsFlags?.join(", ")}]`,
        );
      }
    }

    if (peInfo.importedDlls?.length) {
      lines.push(``, `IMPORTED DLLs`, `  ${peInfo.importedDlls.join(", ")}`);
    }
  }

  if (imageInfo) {
    lines.push(
      ``,
      `IMAGE METADATA`,
      `  Format     : ${imageInfo.format}`,
      `  Dimensions : ${imageInfo.width} × ${imageInfo.height} px`,
      ...(imageInfo.colorType ? [`  Color Type : ${imageInfo.colorType}`] : []),
      ...(imageInfo.dpi
        ? [`  DPI        : ${imageInfo.dpi.x} × ${imageInfo.dpi.y}`]
        : []),
    );
  }

  lines.push(
    ``,
    `TASK`,
    `Cross-reference the SHA256, MD5, and SHA1 against every known FiveM cheat hash in your database.`,
    `Evaluate the imported DLLs, section names, entropy, compile timestamp, and overlay for cheat/injector/packer indicators.`,
    `Give a structured verdict: list each indicator, rate it, then provide a final verdict with confidence rating.`,
  );

  const prompt = lines.join("\n");

  const key = process.env.OPENROUTER_API_KEY;
  if (!key)
    return NextResponse.json(
      { error: "OpenRouter not configured" },
      { status: 503 },
    );

  async function callOR(model: string) {
    return fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
        "X-Title": "7x0 File Analysis",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        stream: false,
        max_tokens: 1200,
      }),
    });
  }

  let res = await callOR(DEFAULT_MODEL);

  if (!res.ok) {
    const text = await res.text();
    const is429 =
      res.status === 429 ||
      text.includes("rate-limited") ||
      text.includes("429");
    if (is429) {
      for (const fb of FALLBACKS) {
        res = await callOR(fb);
        if (res.ok) break;
      }
    }
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: "All models are currently rate-limited. Try again shortly." },
      { status: 502 },
    );
  }

  const data = await res.json();
  const verdict = data?.choices?.[0]?.message?.content ?? "";

  return NextResponse.json({ verdict });
}
