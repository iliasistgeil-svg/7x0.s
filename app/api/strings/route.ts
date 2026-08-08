import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import fs from "node:fs";
import path from "node:path";

const STRINGS_DIR = path.join(process.cwd(), "strings");

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(STRINGS_DIR, { withFileTypes: true });
  } catch {
    return NextResponse.json({ files: [] });
  }

  const files = entries
    .filter((e) => e.isFile())
    .map((e) => {
      const stat = fs.statSync(path.join(STRINGS_DIR, e.name));
      return { name: e.name, size: stat.size };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return NextResponse.json({ files });
}
