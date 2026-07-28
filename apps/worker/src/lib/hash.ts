import { createHash } from "node:crypto";

/** Stable content hash used for `documents.content_hash` / `chunks.content_hash`. */
export function sha256Hex(input: string): string {
  return createHash("sha256").update(input, "utf8").digest("hex");
}
