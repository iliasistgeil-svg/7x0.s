/**
 * Run once after deployment to create the new tables:
 *   npx tsx scripts/migrate.ts
 */
import { createClient } from "@libsql/client";
import { LibsqlDialect } from "kysely-libsql";
import { Kysely, sql } from "kysely";

const db = new Kysely<any>({
  dialect: new LibsqlDialect({
    client: createClient({
      url:
        process.env.TURSO_DATABASE_URL ??
        `file:${process.env.DATABASE_PATH ?? "./local.db"}`,
      authToken: process.env.TURSO_AUTH_TOKEN,
    }),
  }),
});

async function migrate() {
  await db.schema
    .createTable("whitelist")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("discordId", "text", (c) => c.notNull().unique())
    .addColumn("label", "text")
    .addColumn("addedBy", "text", (c) => c.notNull())
    .addColumn("addedAt", "text", (c) => c.notNull())
    .execute();
  console.log("✓ whitelist");

  await db.schema
    .createTable("enterprise")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("name", "text", (c) => c.notNull())
    .addColumn("ownerId", "text", (c) => c.notNull())
    .addColumn("createdAt", "text", (c) => c.notNull())
    .execute();
  console.log("✓ enterprise");

  await db.schema
    .createTable("enterprise_member")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("enterpriseId", "text", (c) => c.notNull())
    .addColumn("discordId", "text", (c) => c.notNull())
    .addColumn("label", "text")
    .addColumn("addedAt", "text", (c) => c.notNull())
    .execute();
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS enterprise_member_uq ON enterprise_member (enterpriseId, discordId)`.execute(
    db,
  );
  console.log("✓ enterprise_member");

  await db.schema
    .createTable("site_setting")
    .ifNotExists()
    .addColumn("key", "text", (c) => c.primaryKey())
    .addColumn("value", "text", (c) => c.notNull())
    .execute();
  await db
    .insertInto("site_setting")
    .values({ key: "whitelist_enforcement", value: "false" })
    .onConflict((oc) => oc.column("key").doNothing())
    .execute();
  console.log("✓ site_setting");

  await db.schema
    .createTable("quiz_score")
    .ifNotExists()
    .addColumn("userId", "text", (c) => c.primaryKey())
    .addColumn("xp", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("correct", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("total", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("updatedAt", "text", (c) => c.notNull())
    .execute();
  console.log("✓ quiz_score");

  await db.schema
    .createTable("guide_post")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("guideSlug", "text", (c) => c.notNull())
    .addColumn("discordMessageId", "text", (c) => c.notNull().unique())
    .addColumn("authorName", "text", (c) => c.notNull())
    .addColumn("authorAvatar", "text")
    .addColumn("channelName", "text", (c) => c.notNull())
    .addColumn("content", "text", (c) => c.notNull())
    .addColumn("imageUrls", "text")
    .addColumn("postedAt", "text", (c) => c.notNull())
    .execute();
  console.log("✓ guide_post");

  console.log("\nMigration complete.");
  process.exit(0);
}

migrate().catch((e) => {
  console.error(e);
  process.exit(1);
});
