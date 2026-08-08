import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;

  const posts = await db
    .selectFrom("guide_post")
    .selectAll()
    .where("guideSlug", "=", slug)
    .orderBy("postedAt", "desc")
    .execute();

  return NextResponse.json(
    posts.map((p: any) => ({
      ...p,
      imageUrls: p.imageUrls ? JSON.parse(p.imageUrls) : [],
    })),
  );
}
