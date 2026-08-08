import { getDiscordUserId, hasLicenseRole } from "./discord-guild";
import { isDiscordIdWhitelisted } from "./whitelist";
import { isEnterpriseDiscordId } from "./enterprise";
import { isWhitelistEnforced } from "./site-settings";
import { db } from "./db";

export async function isUserBanned(userId: string): Promise<{ banned: boolean; reason: string | null }> {
  const row = await db
    .selectFrom("user_ban")
    .select(["reason"])
    .where("userId", "=", userId)
    .executeTakeFirst();
  return { banned: !!row, reason: (row as any)?.reason ?? null };
}

export async function checkDashboardAccess(userId: string): Promise<boolean> {
  const enforced = await isWhitelistEnforced();
  if (!enforced) return true;

  // License role holders are always granted access
  if (await hasLicenseRole(userId)) return true;

  const discordId = await getDiscordUserId(userId);
  if (!discordId) return false;

  const [whitelisted, inEnterprise] = await Promise.all([
    isDiscordIdWhitelisted(discordId),
    isEnterpriseDiscordId(discordId),
  ]);

  return whitelisted || inEnterprise;
}
