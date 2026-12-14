import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const localSecretsFile = resolve(process.cwd(), "dist", "agentflowing", ".dev.vars");
rmSync(localSecretsFile, { force: true });

// The Cloudflare Vite plugin generates a deployment config in dist.
// Preserve the Wrangler Preview settings in that generated config.
const sourceConfigFile = resolve(process.cwd(), "wrangler.jsonc");
const outputConfigFile = resolve(
  process.cwd(),
  "dist",
  "ai_world_creator",
  "wrangler.json",
);

const sourceConfig = JSON.parse(readFileSync(sourceConfigFile, "utf8"));
const outputConfig = JSON.parse(readFileSync(outputConfigFile, "utf8"));

if (sourceConfig.previews) {
  outputConfig.previews = sourceConfig.previews;
  writeFileSync(
    outputConfigFile,
    `${JSON.stringify(outputConfig, null, 2)}\n`,
  );
}
