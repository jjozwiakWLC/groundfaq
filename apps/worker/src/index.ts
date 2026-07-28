// Must load env vars before ../queues (and anything importing it) reads
// process.env.REDIS_URL/DATABASE_URL at module init time.
import "dotenv/config";
import { Worker } from "bullmq";
import { connection } from "./queues";
import { runCrawl } from "./jobs/crawl";
import { runIngestFile } from "./jobs/ingest-file";
import { runEmbed } from "./jobs/embed";

const crawlWorker = new Worker("crawl", (job) => runCrawl(job.data), { connection, concurrency: 2 });
const ingestWorker = new Worker("ingest-file", (job) => runIngestFile(job.data), {
  connection,
  concurrency: 2,
});
const embedWorker = new Worker("embed", (job) => runEmbed(job.data), { connection, concurrency: 4 });

const workers = [crawlWorker, ingestWorker, embedWorker];

for (const worker of workers) {
  worker.on("completed", (job) => {
    console.log(`[${worker.name}] completed job ${job.id}`);
  });
  worker.on("failed", (job, err) => {
    console.error(`[${worker.name}] failed job ${job?.id ?? "?"}:`, err.message);
  });
}

console.log("GroundFAQ worker started — listening on crawl, ingest-file, embed queues");

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}, shutting down worker...`);
  await Promise.all(workers.map((worker) => worker.close()));
  await connection.quit();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
