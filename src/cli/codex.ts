import path from "node:path";
import { home, backupIfExists, writeJson, writeUtf8 } from "../utils/fs";
import type { CliHandler } from "../types";

export const configureCodex: CliHandler = async (_def, ctx) => {
  const dir = path.join(home(), ".codex");
  const authFile = path.join(dir, "auth.json");
  const configFile = path.join(dir, "config.toml");

  backupIfExists(authFile);
  backupIfExists(configFile);

  writeJson(authFile, { OPENAI_API_KEY: ctx.apiKey });

  const tomlBaseUrl = ctx.baseUrl.replace(/\/+$/, "") + "/v1";
  const toml = [
    `model = "kr/claude-opus-4.8"`,
    `model_provider = "labpinky"`,
    ``,
    `[model_providers.labpinky]`,
    `name = "LabPinky"`,
    `base_url = "${tomlBaseUrl}"`,
    `wire_api = "chat"`,
    `env_key = "OPENAI_API_KEY"`,
    ``,
  ].join("\n");

  writeUtf8(configFile, toml);
  return { note: `${authFile} + config.toml` };
};
