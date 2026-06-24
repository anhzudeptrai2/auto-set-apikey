import { normalizeBaseUrl } from "../utils/url";
import { writeConfigFiles } from "../utils/config-writer";
import type { CliHandler } from "../types";

export const configureCodex: CliHandler = async (_def, ctx) => {
  const baseUrl = normalizeBaseUrl(ctx.baseUrl);

  const toml = [
    `model = "kr/claude-opus-4.8"`,
    `model_provider = "labpinky"`,
    ``,
    `[model_providers.labpinky]`,
    `name = "LabPinky"`,
    `base_url = "${baseUrl}"`,
    `wire_api = "chat"`,
    `env_key = "OPENAI_API_KEY"`,
    ``,
  ].join("\n");

  return writeConfigFiles(
    { segments: [".codex", "auth.json"], content: { OPENAI_API_KEY: ctx.apiKey }, format: "json" },
    { segments: [".codex", "config.toml"], content: toml, format: "utf8" },
  );
};
