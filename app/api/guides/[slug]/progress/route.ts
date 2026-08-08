import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getProgress, markComplete, markIncomplete } from "@/lib/guides";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const slugs = await getProgress(session.user.id);
  return NextResponse.json(slugs);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  const { complete } = await req.json();
  if (complete) await markComplete(session.user.id, slug);
  else await markIncomplete(session.user.id, slug);
  return NextResponse.json({ ok: true });
}
