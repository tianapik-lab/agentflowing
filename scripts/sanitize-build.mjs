import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const localSecretsFile = resolve(process.cwd(), "dist", "agentflowing", ".dev.vars");
rmSync(localSecretsFile, { force: true });

// The Cloudflare Vite plugin generates a Wrangler config but currently omits
// the preview-only D1 binding. Restore it from the source config so
// `wrangler preview` uses the dedicated preview database, never production.
const sourceConfigPath = resolve(process.cwd(), "wrangler.jsonc");
const generatedConfigPath = resolve(
  process.cwd(),
  "dist",
  "ai_world_creator",
  "wrangler.json",
);
const sourceConfig = JSON.parse(readFileSync(sourceConfigPath, "utf8"));
const generatedConfig = JSON.parse(readFileSync(generatedConfigPath, "utf8"));
const previewDatabases = sourceConfig.previews?.d1_databases;

if (!Array.isArray(previewDatabases) || previewDatabases.length === 0) {
  throw new Error("Preview D1 database binding is missing from wrangler.jsonc.");
}

if (
  previewDatabases.some(
    (database) =>
      database.database_id ===
      sourceConfig.d1_databases?.find((item) => item.binding === database.binding)
        ?.database_id,
  )
) {
  throw new Error("Preview D1 must not point to the production database.");
}

generatedConfig.previews = {
  ...generatedConfig.previews,
  d1_databases: previewDatabases,
};

writeFileSync(
  generatedConfigPath,
  `${JSON.stringify(generatedConfig, null, 2)}\\n`,
);
