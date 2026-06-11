import path from "node:path";
import { home, backupIfExists, writeUtf8 } from "../utils/fs";
import type { CliHandler } from "../types";

export const configureHermes: CliHandler = async (_def, ctx) => {
  const dir = path.join(home(), ".hermes");
  const configFile = path.join(dir, "config.yaml");
  const envFile = path.join(dir, ".env");

  backupIfExists(configFile);
  backupIfExists(envFile);

  const baseUrl = ctx.baseUrl.replace(/\/+$/, "") + "/v1";

  const yaml = [
    `model:`,
    `  default: "kr/claude-opus-4.8"`,
    `  provider: "custom"`,
    `  base_url: "${baseUrl}"`,
    ``,
  ].join("\n");

  const env = [`OPENAI_API_KEY=${ctx.apiKey}`, ``].join("\n");

  writeUtf8(configFile, yaml);
  writeUtf8(envFile, env);

  return { note: `${configFile} + .env` };
};
