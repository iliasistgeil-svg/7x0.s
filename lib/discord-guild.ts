import { auth } from "./auth";
import { db } from "./db";
import { Redis } from "@upstash/redis";

export const ALL_ADMIN_TABS = ["changelogs", "announce", "users", "whitelist", "enterprise", "analytics", "chat"] as const;
export type AdminTab = (typeof ALL_ADMIN_TABS)[number];

export const REQUIRED_GUILD_ID = "1495060847112884315";
export const ADMIN_ROLE_ID     = "1501576986580222155";
export const LICENSE_ROLE_ID   = "1501576894686953574";
export const GUILD_INVITE_URL  = "https://discord.gg/jsEB4BVa4";

const ROLE_CACHE_TTL = 300; // 5 minutes in seconds

function redis() {
  return new Redis({
    url:   process.env.KV_REST_API_URL!,
    token: process.env.KV_REST_API_TOKEN!,
  });
}

function rolesCacheKey(discordId: string) {
  return `guild:roles:${discordId}`;
}

export async function getDiscordUserId(userId: string): Promise<string | null> {
  const ctx = await auth.$context;
  const accounts = await (ctx as any).internalAdapter.findAccountByUserId(userId);
  const discord = (accounts as any[]).find((a) => a.providerId === "discord");
  return discord?.accountId ?? null;
}

async function getGuildMemberRoles(discordId: string): Promise<string[] | null> {
  if (!process.env.DISCORD_BOT_TOKEN) return [];

  // 1. Try Redis cache first — survives across serverless invocations
  try {
    const cached = await redis().get<string>(rolesCacheKey(discordId));
    if (cached !== null && cached !== undefined) {
      return cached === "__not_member__" ? null : JSON.parse(cached);
    }
  } catch {
    // Redis miss or error — fall through to Discord API
  }

  // 2. Fetch from Discord API
  const res = await fetch(
    `https://discord.com/api/guilds/${REQUIRED_GUILD_ID}/members/${discordId}`,
    {
      headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` },
      cache: "no-store",
    },
  );

  if (!res.ok) {
    console.error(
      `[guild] Member fetch status=${res.status} discordId=${discordId}:`,
      await res.text().catch(() => ""),
    );
    // Cache negative result for 1 minute to avoid hammering Discord
    try { await redis().set(rolesCacheKey(discordId), "__not_member__", { ex: 60 }); } catch {}
    return null;
  }

  const member = await res.json();
  const roles: string[] = member.roles ?? [];

  // 3. Store in Redis for 5 minutes
  try { await redis().set(rolesCacheKey(discordId), JSON.stringify(roles), { ex: ROLE_CACHE_TTL }); } catch {}

  return roles;
}

export async function isInRequiredGuild(userId: string): Promise<boolean> {
  const discordId = await getDiscordUserId(userId);
  if (!discordId) return false;
  const roles = await getGuildMemberRoles(discordId);
  return roles !== null;
}

export async function isSuperAdmin(userId: string): Promise<boolean> {
  const discordId = await getDiscordUserId(userId);
  if (!discordId) return false;
  const roles = await getGuildMemberRoles(discordId);
  return roles?.includes(ADMIN_ROLE_ID) ?? false;
}

export async function hasAdminRole(userId: string): Promise<boolean> {
  if (await isSuperAdmin(userId)) return true;
  const row = await db
    .selectFrom("admin_role")
    .select("userId")
    .where("userId", "=", userId)
    .executeTakeFirst();
  return !!row;
}

export async function getAdminPermissions(
  userId: string,
): Promise<{ tabs: AdminTab[]; isSuperAdmin: boolean } | null> {
  if (await isSuperAdmin(userId)) {
    return { tabs: [...ALL_ADMIN_TABS], isSuperAdmin: true };
  }
  const row = await db
    .selectFrom("admin_role")
    .select("permissions")
    .where("userId", "=", userId)
    .executeTakeFirst();
  if (!row) return null;
  const tabs = JSON.parse(row.permissions as string) as AdminTab[];
  return { tabs, isSuperAdmin: false };
}

export async function getAllAdminUserIds(): Promise<string[]> {
  const ids = new Set<string>();

  const subAdmins = await db.selectFrom("admin_role").select("userId").execute();
  for (const row of subAdmins) ids.add((row as any).userId);

  if (process.env.DISCORD_BOT_TOKEN) {
    const res = await fetch(
      `https://discord.com/api/guilds/${REQUIRED_GUILD_ID}/members?limit=1000`,
      { headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` }, cache: "no-store" },
    );
    if (res.ok) {
      const members = await res.json();
      const adminDiscordIds: string[] = (members as any[])
        .filter((m: any) => (m.roles as string[])?.includes(ADMIN_ROLE_ID))
        .map((m: any) => m.user?.id as string)
        .filter(Boolean);

      if (adminDiscordIds.length > 0) {
        const accounts = await db
          .selectFrom("account")
          .select("userId")
          .where("providerId", "=", "discord")
          .where("accountId", "in", adminDiscordIds)
          .execute();
        for (const acc of accounts) ids.add((acc as any).userId);
      }
    }
  }

  return [...ids];
}

export async function hasLicenseRole(userId: string): Promise<boolean> {
  const discordId = await getDiscordUserId(userId);
  if (!discordId) return false;
  const roles = await getGuildMemberRoles(discordId);
  return roles?.includes(LICENSE_ROLE_ID) ?? false;
}
