import { describe, expect, it, vi, beforeEach } from "vitest";
import { JobValidationError, assertJobContext } from "./validate-job-context";

const mockSelect = vi.fn();
const mockFrom = vi.fn();
const mockWhere = vi.fn();
const mockLimit = vi.fn();

vi.mock("../db", () => ({
  db: {
    select: (...args: unknown[]) => {
      mockSelect(...args);
      return { from: mockFrom };
    },
  },
}));

function queueRows(...rows: unknown[]) {
  mockFrom.mockReturnValue({ where: mockWhere });
  mockWhere.mockReturnValue({ limit: mockLimit });
  mockLimit.mockResolvedValueOnce(rows);
}

describe("assertJobContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when job tenantId does not match payload", async () => {
    queueRows({
      id: "job-1",
      tenantId: "tenant-a",
      agentId: "agent-1",
      type: "crawl",
      payload: { sourceId: "source-1" },
    });

    await expect(
      assertJobContext({
        jobId: "job-1",
        tenantId: "tenant-b",
        agentId: "agent-1",
        type: "crawl",
        sourceId: "source-1",
      })
    ).rejects.toThrow(JobValidationError);
  });

  it("throws when source tenant/agent does not match payload", async () => {
    queueRows({
      id: "job-1",
      tenantId: "tenant-1",
      agentId: "agent-1",
      type: "crawl",
      payload: { sourceId: "source-1" },
    });
    queueRows({
      id: "source-1",
      tenantId: "tenant-1",
      agentId: "agent-other",
    });

    await expect(
      assertJobContext({
        jobId: "job-1",
        tenantId: "tenant-1",
        agentId: "agent-1",
        type: "crawl",
        sourceId: "source-1",
      })
    ).rejects.toThrow("Source tenant/agent does not match job payload");
  });

  it("throws when document sourceId does not match payload", async () => {
    queueRows({
      id: "job-1",
      tenantId: "tenant-1",
      agentId: "agent-1",
      type: "embed",
      payload: { sourceId: "source-1", documentId: "doc-1" },
    });
    queueRows({
      id: "source-1",
      tenantId: "tenant-1",
      agentId: "agent-1",
    });
    queueRows({
      id: "doc-1",
      tenantId: "tenant-1",
      agentId: "agent-1",
      sourceId: "source-other",
    });

    await expect(
      assertJobContext({
        jobId: "job-1",
        tenantId: "tenant-1",
        agentId: "agent-1",
        type: "embed",
        sourceId: "source-1",
        documentId: "doc-1",
      })
    ).rejects.toThrow("Document sourceId does not match job payload");
  });

  it("passes when job, source, and document are consistent", async () => {
    queueRows({
      id: "job-1",
      tenantId: "tenant-1",
      agentId: "agent-1",
      type: "embed",
      payload: { sourceId: "source-1", documentId: "doc-1" },
    });
    queueRows({
      id: "source-1",
      tenantId: "tenant-1",
      agentId: "agent-1",
    });
    queueRows({
      id: "doc-1",
      tenantId: "tenant-1",
      agentId: "agent-1",
      sourceId: "source-1",
    });

    await expect(
      assertJobContext({
        jobId: "job-1",
        tenantId: "tenant-1",
        agentId: "agent-1",
        type: "embed",
        sourceId: "source-1",
        documentId: "doc-1",
      })
    ).resolves.toBeUndefined();
  });
});
