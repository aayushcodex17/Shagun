import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Lazy initialisation on purpose. Next.js evaluates top-level module code at
 * build time, and the drivers throw without DATABASE_URL — so a module-level
 * client would break `next build` before the database is provisioned.
 *
 * A plain function, not a Proxy: Proxy wrappers break libraries that
 * introspect the client.
 */

/**
 * Neon's driver speaks HTTP to Neon's endpoint and cannot reach an ordinary
 * Postgres, so a plain connection string (a local cluster, say) falls back to
 * node-postgres. Production points at Neon and is unaffected.
 */
function isNeonUrl(url: string): boolean {
  return /neon\.(tech|build)/.test(url) || url.includes("neon.");
}

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Provision Neon Postgres, then run `vercel env pull .env.local --yes`.",
    );
  }

  if (isNeonUrl(url)) {
    return drizzleNeon(neon(url), { schema });
  }

  return drizzlePg(new Pool({ connectionString: url }), { schema });
}

type Db = ReturnType<typeof createDb>;

let cached: Db | null = null;

export function getDb(): Db {
  if (!cached) cached = createDb();
  return cached;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
