import { Queue } from "bullmq";
import IORedis from "ioredis";

const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";

// Mirrors `apps/worker/src/queues.ts` connection config so producer (here)
// and consumer (the worker process) agree on queue names. Reused across
// Next.js dev-server hot reloads the same way `lib/db.ts` reuses its
// Postgres pool, to avoid leaking a new ioredis connection per file save.
declare global {
  var __groundfaqRedis: IORedis | undefined;
}

export const connection =
  globalThis.__groundfaqRedis ?? new IORedis(redisUrl, { maxRetriesPerRequest: null });

if (process.env.NODE_ENV !== "production") {
  globalThis.__groundfaqRedis = connection;
}

export const crawlQueue = new Queue("crawl", { connection });
export const ingestQueue = new Queue("ingest-file", { connection });
export const embedQueue = new Queue("embed", { connection });
