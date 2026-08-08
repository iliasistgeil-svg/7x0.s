import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getReactions, setReaction, removeReaction } from "@/lib/guides";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  const reactions = await getReactions(slug, session.user.id);
  return NextResponse.json(reactions);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  const { helpful } = await req.json();
  if (helpful === null || helpful === undefined) {
    await removeReaction(session.user.id, slug);
  } else {
    await setReaction(session.user.id, slug, !!helpful);
  }
  const reactions = await getReactions(slug, session.user.id);
  return NextResponse.json(reactions);
}
