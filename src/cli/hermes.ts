import { normalizeBaseUrl } from "../utils/url";
import { buildEnvContent } from "../utils/env-file";
import { writeConfigFiles } from "../utils/config-writer";
import type { CliHandler } from "../types";

export const configureHermes: CliHandler = async (_def, ctx) => {
  const baseUrl = normalizeBaseUrl(ctx.baseUrl);

  const yaml = [
    `model:`,
    `  default: "kr/claude-opus-4.8"`,
    `  provider: "custom"`,
    `  base_url: "${baseUrl}"`,
    ``,
  ].join("\n");

  const env = buildEnvContent({ OPENAI_API_KEY: ctx.apiKey });

  return writeConfigFiles(
    { segments: [".hermes", "config.yaml"], content: yaml, format: "utf8" },
    { segments: [".hermes", ".env"], content: env, format: "utf8" },
  );
};
