import { normalizeBaseUrl } from "../utils/url";
import { buildOpenAiEnv } from "../utils/env-file";
import { writeConfigFiles } from "../utils/config-writer";
import type { CliHandler } from "../types";

export const configureDeepSeek: CliHandler = async (_def, ctx) => {
  const baseUrl = normalizeBaseUrl(ctx.baseUrl);
  const env = buildOpenAiEnv(ctx.apiKey, baseUrl, "kr/claude-opus-4.8");

  return writeConfigFiles({
    segments: [".deepseek", ".env"],
    content: env,
    format: "utf8",
  });
};
