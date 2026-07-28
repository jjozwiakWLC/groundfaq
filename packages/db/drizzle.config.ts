import { defineConfig } from "drizzle-kit";

const databaseUrl =
  process.env.DATABASE_URL ?? "postgresql://groundfaq:groundfaq@localhost:55432/groundfaq";

export default defineConfig({
  dialect: "postgresql",
  schema: [
    "./src/schema/tenancy.ts",
    "./src/schema/knowledge.ts",
    "./src/schema/chat.ts",
    "./src/schema/jobs.ts",
  ],
  out: "./drizzle",
  dbCredentials: {
    url: databaseUrl,
  },
  verbose: true,
  strict: true,
});
