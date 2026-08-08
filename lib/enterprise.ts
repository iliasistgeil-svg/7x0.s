import { db } from "./db";

export type Enterprise = {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
};

export type EnterpriseWithOwner = Enterprise & {
  ownerName: string | null;
  ownerImage: string | null;
  memberCount: number;
};

export type EnterpriseMember = {
  id: string;
  enterpriseId: string;
  discordId: string;
  label: string | null;
  addedAt: string;
};

export async function getEnterprises(): Promise<EnterpriseWithOwner[]> {
  const rows = await db
    .selectFrom("enterprise")
    .leftJoin("user", "user.id", "enterprise.ownerId")
    .select([
      "enterprise.id",
      "enterprise.name",
      "enterprise.ownerId",
      "enterprise.createdAt",
      "user.name as ownerName",
      "user.image as ownerImage",
    ])
    .orderBy("enterprise.createdAt", "desc")
    .execute();

  return Promise.all(
    rows.map(async (e: any) => {
      const countRow = await db
        .selectFrom("enterprise_member")
        .select((eb) => eb.fn.countAll<number>().as("count"))
        .where("enterpriseId", "=", e.id)
        .executeTakeFirst();
      return {
        id: e.id as string,
        name: e.name as string,
        ownerId: e.ownerId as string,
        ownerName: e.ownerName as string | null,
        ownerImage: e.ownerImage as string | null,
        createdAt: e.createdAt as string,
        memberCount: Number(countRow?.count ?? 0),
      };
    }),
  );
}

export async function getEnterprise(id: string): Promise<Enterprise | null> {
  const row = await db
    .selectFrom("enterprise")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();
  return (row as Enterprise) ?? null;
}

export async function getOwnedEnterprise(
  ownerId: string,
): Promise<Enterprise | null> {
  const row = await db
    .selectFrom("enterprise")
    .selectAll()
    .where("ownerId", "=", ownerId)
    .executeTakeFirst();
  return (row as Enterprise) ?? null;
}

export async function createEnterprise(
  name: string,
  ownerId: string,
): Promise<Enterprise> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await db
    .insertInto("enterprise")
    .values({ id, name, ownerId, createdAt })
    .execute();
  return { id, name, ownerId, createdAt };
}

export async function deleteEnterprise(id: string): Promise<void> {
  await db
    .deleteFrom("enterprise_member")
    .where("enterpriseId", "=", id)
    .execute();
  await db.deleteFrom("enterprise").where("id", "=", id).execute();
}

export async function getEnterpriseMembers(
  enterpriseId: string,
): Promise<EnterpriseMember[]> {
  const rows = await db
    .selectFrom("enterprise_member")
    .selectAll()
    .where("enterpriseId", "=", enterpriseId)
    .orderBy("addedAt", "desc")
    .execute();
  return rows as EnterpriseMember[];
}

export async function addEnterpriseMember(
  enterpriseId: string,
  discordId: string,
  label?: string | null,
): Promise<void> {
  await db
    .insertInto("enterprise_member")
    .values({
      id: crypto.randomUUID(),
      enterpriseId,
      discordId,
      label: label ?? null,
      addedAt: new Date().toISOString(),
    })
    .onConflict((oc) =>
      oc
        .columns(["enterpriseId", "discordId"])
        .doUpdateSet({ label: label ?? null }),
    )
    .execute();
}

export async function removeEnterpriseMember(id: string): Promise<void> {
  await db.deleteFrom("enterprise_member").where("id", "=", id).execute();
}

export async function isEnterpriseDiscordId(
  discordId: string,
): Promise<boolean> {
  const row = await db
    .selectFrom("enterprise_member")
    .select("id")
    .where("discordId", "=", discordId)
    .executeTakeFirst();
  return !!row;
}
