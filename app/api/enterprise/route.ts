import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getOwnedEnterprise, getEnterpriseMembers } from "@/lib/enterprise";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const enterprise = await getOwnedEnterprise(session.user.id);
  if (!enterprise)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  const members = await getEnterpriseMembers(enterprise.id);
  return NextResponse.json({ enterprise, members });
}
