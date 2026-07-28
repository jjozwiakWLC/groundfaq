import {
  pgTable,
  uuid,
  text,
  timestamp,
  index,
  uniqueIndex,
  vector,
  customType,
} from "drizzle-orm/pg-core";
import { tenants, agents } from "./tenancy";

// tsvector is not modeled natively by drizzle-orm; this custom type lets us
// declare the column (populated by the worker / a future trigger) so the
// schema and generated SQL stay accurate without pulling in generation logic
// here. Queries can also fall back to `to_tsvector('english', content)`
// directly if this column is left null.
export const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

export const sources = pgTable(
  "sources",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    agentId: uuid("agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    // url|pdf|docx|txt
    type: text("type").notNull(),
    url: text("url"),
    filename: text("filename"),
    // pending|crawling|ready|error
    status: text("status").notNull().default("pending"),
    lastCrawledAt: timestamp("last_crawled_at", { withTimezone: true }),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("sources_tenant_agent_idx").on(t.tenantId, t.agentId)]
);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    agentId: uuid("agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    url: text("url"),
    contentHash: text("content_hash").notNull(),
    // low|medium|high
    trustLevel: text("trust_level").notNull().default("medium"),
    language: text("language").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("documents_tenant_agent_idx").on(t.tenantId, t.agentId),
    index("documents_source_idx").on(t.sourceId),
    uniqueIndex("documents_source_content_hash_uidx").on(t.sourceId, t.contentHash),
  ]
);

export const chunks = pgTable(
  "chunks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    agentId: uuid("agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "cascade" }),
    documentId: uuid("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    contentHash: text("content_hash").notNull(),
    locator: text("locator").notNull(),
    language: text("language").notNull(),
    // low|medium|high
    trustLevel: text("trust_level").notNull().default("medium"),
    // populated by the embed worker (Task 5); nullable until embedded
    embedding: vector("embedding", { dimensions: 1536 }),
    // populated by worker/trigger for hybrid search; nullable for now
    fts: tsvector("fts"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("chunks_tenant_agent_idx").on(t.tenantId, t.agentId),
    index("chunks_document_idx").on(t.documentId),
    index("chunks_fts_gin_idx").using("gin", t.fts),
    // Vector ANN index (HNSW/ivfflat) intentionally deferred to a later task
    // once we have real embedding volume to tune it against; the pgvector
    // extension itself is enabled in the first migration so `embedding`
    // still supports exact cosine search meanwhile.
  ]
);
