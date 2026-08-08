import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-bot-secret");
  if (!secret || secret !== process.env.BOT_SYNC_SECRET)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { guideSlug, discordMessageId, authorName, authorAvatar, channelName, content, imageUrls, postedAt } = body;

  if (!guideSlug || !discordMessageId || !authorName || !channelName || !content)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  try {
    await db
      .insertInto("guide_post")
      .values({
        id: randomUUID(),
        guideSlug,
        discordMessageId,
        authorName,
        authorAvatar: authorAvatar ?? null,
        channelName,
        content,
        imageUrls: imageUrls ? JSON.stringify(imageUrls) : null,
        postedAt: postedAt ?? new Date().toISOString(),
      })
      .onConflict((oc) => oc.column("discordMessageId").doNothing())
      .execute();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[guides/sync]", err);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const secret = req.headers.get("x-bot-secret");
  if (!secret || secret !== process.env.BOT_SYNC_SECRET)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { discordMessageId } = await req.json();
  if (!discordMessageId)
    return NextResponse.json({ error: "Missing discordMessageId" }, { status: 400 });

  await db.deleteFrom("guide_post").where("discordMessageId", "=", discordMessageId).execute();
  return NextResponse.json({ ok: true });
}
