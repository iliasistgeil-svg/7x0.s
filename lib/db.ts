import { createClient } from "@libsql/client";
import { LibsqlDialect } from "kysely-libsql";
import { Kysely } from "kysely";

function createDb() {
  const url =
    process.env.TURSO_DATABASE_URL ??
    (process.env.NODE_ENV === "production"
      ? (() => {
          throw new Error(
            "TURSO_DATABASE_URL is required in production. Add it to your Vercel environment variables.",
          );
        })()
      : `file:${process.env.DATABASE_PATH ?? "./local.db"}`);

  const client = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });

  return new Kysely<any>({ dialect: new LibsqlDialect({ client }) });
}

export const db = createDb();
