import { describe, expect, it } from "vitest";
import { getTableColumns, getTableName } from "drizzle-orm";
import { tenants, users, memberships, tenantInvites, agents } from "./tenancy";
import { sources, documents, chunks } from "./knowledge";
import { conversations, messages, leads, knowledgeGaps } from "./chat";
import { jobs, usageEvents } from "./jobs";

describe("schema", () => {
  it("uses expected table names", () => {
    expect(getTableName(tenants)).toBe("tenants");
    expect(getTableName(users)).toBe("users");
    expect(getTableName(memberships)).toBe("memberships");
    expect(getTableName(tenantInvites)).toBe("tenant_invites");
    expect(getTableName(agents)).toBe("agents");
    expect(getTableName(sources)).toBe("sources");
    expect(getTableName(documents)).toBe("documents");
    expect(getTableName(chunks)).toBe("chunks");
    expect(getTableName(conversations)).toBe("conversations");
    expect(getTableName(messages)).toBe("messages");
    expect(getTableName(leads)).toBe("leads");
    expect(getTableName(knowledgeGaps)).toBe("knowledge_gaps");
    expect(getTableName(jobs)).toBe("jobs");
    expect(getTableName(usageEvents)).toBe("usage_events");
  });

  it("scopes every tenant-owned table with tenant_id", () => {
    const tenantOwned = [
      memberships,
      tenantInvites,
      agents,
      sources,
      documents,
      chunks,
      conversations,
      messages,
      leads,
      knowledgeGaps,
      jobs,
      usageEvents,
    ];
    for (const table of tenantOwned) {
      expect(getTableColumns(table)).toHaveProperty("tenantId");
    }
  });

  it("gives chunks a 1536-dim vector embedding column", () => {
    const columns = getTableColumns(chunks) as Record<string, unknown>;
    const embedding = columns.embedding as { dimensions?: number } | undefined;
    expect(embedding?.dimensions).toBe(1536);
  });
});
