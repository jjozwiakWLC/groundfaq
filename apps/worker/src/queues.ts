import { Queue } from "bullmq";
import IORedis from "ioredis";

const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";

// `maxRetriesPerRequest: null` is required by BullMQ so ioredis doesn't give
// up and drop in-flight blocking commands (BRPOPLPUSH etc.) used internally.
export const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

export const crawlQueue = new Queue("crawl", { connection });
export const ingestQueue = new Queue("ingest-file", { connection });
export const embedQueue = new Queue("embed", { connection });
