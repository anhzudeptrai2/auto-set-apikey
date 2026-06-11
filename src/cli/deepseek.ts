import path from "node:path";
import { home, backupIfExists, writeUtf8 } from "../utils/fs";
import type { CliHandler } from "../types";

export const configureDeepSeek: CliHandler = async (_def, ctx) => {
  const dir = path.join(home(), ".deepseek");
  const envFile = path.join(dir, ".env");

  backupIfExists(envFile);

  const baseUrl = ctx.baseUrl.replace(/\/+$/, "") + "/v1";
  const env = [
    `OPENAI_API_KEY=${ctx.apiKey}`,
    `OPENAI_BASE_URL=${baseUrl}`,
    `OPENAI_MODEL=kr/claude-opus-4.8`,
    ``,
  ].join("\n");

  writeUtf8(envFile, env);
  return { note: envFile };
};
