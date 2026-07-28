import { and, eq } from "drizzle-orm";
import { documents, jobs, sources } from "@groundfaq/db";
import { db } from "../db";

export class JobValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JobValidationError";
  }
}

type JobContextParams = {
  jobId: string;
  tenantId: string;
  agentId: string;
  type: string;
  sourceId: string;
  documentId?: string;
};

export async function assertJobContext(params: JobContextParams): Promise<void> {
  const { jobId, tenantId, agentId, type, sourceId, documentId } = params;

  const [job] = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (!job) {
    throw new JobValidationError(`Job ${jobId} not found`);
  }
  if (job.tenantId !== tenantId) {
    throw new JobValidationError("Job tenantId does not match payload");
  }
  if (job.agentId !== agentId) {
    throw new JobValidationError("Job agentId does not match payload");
  }
  if (job.type !== type) {
    throw new JobValidationError(`Job type mismatch: expected ${type}, got ${job.type}`);
  }

  const payload = job.payload as Record<string, unknown> | null;
  if (payload?.sourceId && payload.sourceId !== sourceId) {
    throw new JobValidationError("Job payload sourceId does not match payload");
  }
  if (documentId && payload?.documentId && payload.documentId !== documentId) {
    throw new JobValidationError("Job payload documentId does not match payload");
  }

  const [source] = await db.select().from(sources).where(eq(sources.id, sourceId)).limit(1);
  if (!source) {
    throw new JobValidationError(`Source ${sourceId} not found`);
  }
  if (source.tenantId !== tenantId || source.agentId !== agentId) {
    throw new JobValidationError("Source tenant/agent does not match job payload");
  }

  if (documentId) {
    const [document] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, documentId))
      .limit(1);
    if (!document) {
      throw new JobValidationError(`Document ${documentId} not found`);
    }
    if (document.tenantId !== tenantId || document.agentId !== agentId) {
      throw new JobValidationError("Document tenant/agent does not match job payload");
    }
    if (document.sourceId !== sourceId) {
      throw new JobValidationError("Document sourceId does not match job payload");
    }
  }
}

export type TenancyScope = { tenantId: string; agentId: string };

export function tenancyScope(tenantId: string, agentId: string): TenancyScope {
  return { tenantId, agentId };
}

export function scopedJobWhere(jobId: string, scope: TenancyScope) {
  return and(eq(jobs.id, jobId), eq(jobs.tenantId, scope.tenantId), eq(jobs.agentId, scope.agentId));
}

export function scopedSourceWhere(sourceId: string, scope: TenancyScope) {
  return and(
    eq(sources.id, sourceId),
    eq(sources.tenantId, scope.tenantId),
    eq(sources.agentId, scope.agentId)
  );
}
