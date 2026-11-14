import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Lazy initialisation on purpose. Next.js evaluates top-level module code at
 * build time, and `neon()` throws when DATABASE_URL is absent — so a module
 * level client would break `next build` before the database is provisioned.
 *
 * A plain function, not a Proxy: Proxy wrappers break libraries that inspect
 * the client object.
 */
function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Provision Neon Postgres, then run `vercel env pull .env.local --yes`.",
    );
  }
  return drizzle(neon(url), { schema });
}

let cached: ReturnType<typeof createDb> | null = null;

export function getDb() {
  if (!cached) cached = createDb();
  return cached;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
