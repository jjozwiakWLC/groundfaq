/**
 * Payload 3.86 + tsx: default import of @next/env is undefined under CJS interop.
 * Patch loadEnv.js once so `pnpm seed:cms` works with tsx (see payloadcms/payload#16683).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { globSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const matches = globSync(
  "node_modules/.pnpm/payload@*/node_modules/payload/dist/bin/loadEnv.js",
  { cwd: root }
);

if (matches.length === 0) {
  console.warn("patch-payload-loadenv: payload loadEnv.js not found — skipping");
  process.exit(0);
}

for (const relativePath of matches) {
  const loadEnvPath = path.join(root, relativePath);
  const original = readFileSync(loadEnvPath, "utf8");
  const patched = original
    .replace(
      "import nextEnvImport from '@next/env';",
      "import * as nextEnvImport from '@next/env';"
    )
    .replace(
      "const { loadEnvConfig } = nextEnvImport;",
      "const { loadEnvConfig } = nextEnvImport.default ?? nextEnvImport;"
    );

  if (original === patched) {
    continue;
  }

  writeFileSync(loadEnvPath, patched);
}
