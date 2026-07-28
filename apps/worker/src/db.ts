import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@groundfaq/db";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://groundfaq:groundfaq@localhost:55432/groundfaq";

// The worker is a standalone long-running process (not a Next.js dev server),
// so unlike `apps/web/lib/db.ts` there's no HMR reconnect churn to guard
// against — a single pool for the process lifetime is enough.
export const client = postgres(connectionString, { max: 10 });

export const db = drizzle(client, { schema });
