import { betterAuth } from "better-auth";
import { kyselyAdapter } from "@better-auth/kysely-adapter";
import { twoFactor } from "better-auth/plugins";
import { createAuthMiddleware } from "better-auth/api";
import { Redis } from "@upstash/redis";
import { randomBytes } from "crypto";
import { db } from "./db";

function createSecondaryStorage() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return undefined;

  const redis = new Redis({ url, token });
  return {
    get: (key: string) => redis.get<string>(key),
    set: (key: string, value: string, ttl?: number) =>
      redis
        .set(key, value, ttl ? { ex: ttl } : undefined)
        .then(() => undefined),
    delete: (key: string) => redis.del(key).then(() => undefined),
  };
}

export const auth = betterAuth({
  database: kyselyAdapter(db, { type: "sqlite" }),
  secondaryStorage: createSecondaryStorage(),
  advanced: {
    useSecureCookies: false,
  },
  trustedOrigins: [
    process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    "http://localhost:3000",
    "http://localhost:3001",
    "https://7x0.site",
  ],
  socialProviders: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      disableDefaultScope: true,
      scope: ["identify"],
      mapProfileToUser: (profile) => ({
        email: `${profile.id}@discord.invalid`,
      }),
    },
  },
  plugins: [
    twoFactor({
      issuer: "7x0",
      allowPasswordless: true,
      skipVerificationOnEnable: true,
    }),
  ],
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      // Only intercept OAuth provider callbacks
      if ((ctx as any).path !== "/callback/:id") return;

      const newSession = (ctx.context as any).newSession as {
        user: { id: string; twoFactorEnabled?: boolean };
        session: { token: string };
      } | null;
      if (!newSession?.user?.twoFactorEnabled) return;

      // If the user initiated a 2FA recovery flow, skip the 2FA gate so
      // /api/auth/recovery-complete can disable 2FA using the live session.
      const cookieHeader = ctx.request?.headers?.get?.("cookie") ?? "";
      if (cookieHeader.includes("recovery_mode=1")) {
        throw ctx.redirect("/api/auth/recovery-complete");
      }

      // Delete the OAuth session so it cannot be used without 2FA
      await ctx.context.internalAdapter.deleteSession(newSession.session.token);

      // Create a short-lived 2FA pending verification record
      const maxAge = 600;
      const identifier = `2fa-${randomBytes(15).toString("hex")}`;
      await ctx.context.internalAdapter.createVerificationValue({
        value: newSession.user.id,
        identifier,
        expiresAt: new Date(Date.now() + maxAge * 1000),
      });

      // Set the two_factor signed cookie (same name/format the twoFactor plugin expects)
      const twoFactorCookie = ctx.context.createAuthCookie("two_factor", {
        maxAge,
      });
      await ctx.setSignedCookie(
        twoFactorCookie.name,
        identifier,
        ctx.context.secret,
        twoFactorCookie.attributes,
      );

      // Override the redirect to the 2FA verification page
      throw ctx.redirect("/two-factor");
    }),
  },
});
