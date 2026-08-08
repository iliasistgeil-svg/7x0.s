export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { createClient } = await import("@libsql/client");
  const { LibsqlDialect } = await import("kysely-libsql");
  const { Kysely, sql } = await import("kysely");

  const url =
    process.env.TURSO_DATABASE_URL ??
    `file:${process.env.DATABASE_PATH ?? "./local.db"}`;

  const db = new Kysely<any>({
    dialect: new LibsqlDialect({
      client: createClient({
        url,
        authToken: process.env.TURSO_AUTH_TOKEN,
      }),
    }),
  });

  await db.schema
    .createTable("whitelist")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("discordId", "text", (c) => c.notNull().unique())
    .addColumn("label", "text")
    .addColumn("addedBy", "text", (c) => c.notNull())
    .addColumn("addedAt", "text", (c) => c.notNull())
    .execute();

  await db.schema
    .createTable("enterprise")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("name", "text", (c) => c.notNull())
    .addColumn("ownerId", "text", (c) => c.notNull())
    .addColumn("createdAt", "text", (c) => c.notNull())
    .execute();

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

  await db.schema
    .createTable("quiz_score")
    .ifNotExists()
    .addColumn("userId", "text", (c) => c.primaryKey())
    .addColumn("xp", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("correct", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("total", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("updatedAt", "text", (c) => c.notNull())
    .execute();

  await db.schema
    .createTable("admin_role")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("userId", "text", (c) => c.notNull().unique())
    .addColumn("permissions", "text", (c) => c.notNull())
    .addColumn("addedBy", "text", (c) => c.notNull())
    .addColumn("addedAt", "text", (c) => c.notNull())
    .execute();

  await db.schema
    .createTable("admin_chat")
    .ifNotExists()
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("userId", "text", (c) => c.notNull())
    .addColumn("message", "text", (c) => c.notNull())
    .addColumn("createdAt", "text", (c) => c.notNull())
    .execute();

  await db.schema
    .createTable("user_ban")
    .ifNotExists()
    .addColumn("userId", "text", (c) => c.primaryKey())
    .addColumn("adminId", "text", (c) => c.notNull())
    .addColumn("reason", "text")
    .addColumn("createdAt", "text", (c) => c.notNull())
    .execute();

  await db.destroy();
}
