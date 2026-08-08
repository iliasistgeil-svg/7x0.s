import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import fs from "node:fs";
import path from "node:path";

const STRINGS_DIR = path.join(process.cwd(), "strings");

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { filename } = await params;
  const decoded = decodeURIComponent(filename);

  // Prevent path traversal
  const resolved = path.resolve(STRINGS_DIR, decoded);
  if (!resolved.startsWith(STRINGS_DIR + path.sep) && resolved !== STRINGS_DIR) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!fs.existsSync(resolved)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const buf = fs.readFileSync(resolved);
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${decoded}"`,
      "Content-Length": String(buf.length),
    },
  });
}
