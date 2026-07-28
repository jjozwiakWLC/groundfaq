import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@groundfaq/db";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://groundfaq:groundfaq@localhost:55432/groundfaq";

// Reuse a single connection pool across Next.js dev-server hot reloads so we
// don't leak Postgres connections on every file save.
declare global {
  var __groundfaqSql: ReturnType<typeof postgres> | undefined;
}

export const client = globalThis.__groundfaqSql ?? postgres(connectionString, { max: 10 });

if (process.env.NODE_ENV !== "production") {
  globalThis.__groundfaqSql = client;
}

export const db = drizzle(client, { schema });
