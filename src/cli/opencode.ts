import { normalizeBaseUrl } from "../utils/url";
import { writeConfigFiles } from "../utils/config-writer";
import type { CliHandler } from "../types";

export const configureOpenCode: CliHandler = async (_def, ctx) => {
  const baseUrl = normalizeBaseUrl(ctx.baseUrl);
  const config = {
    $schema: "https://opencode.ai/config.json",
    provider: {
      labpinky: {
        npm: "@ai-sdk/openai-compatible",
        name: "LabPinky",
        options: {
          baseURL: baseUrl,
          apiKey: ctx.apiKey,
        },
        models: {
          "kr/claude-opus-4.8": { name: "Claude Opus 4.8" },
          "kr/claude-opus-4.7": { name: "Claude Opus 4.7" },
          "kr/claude-sonnet-4.6": { name: "Claude Sonnet 4.6" },
        },
      },
    },
    model: "labpinky/kr/claude-opus-4.8",
  };

  return writeConfigFiles({
    segments: [".config", "opencode", "opencode.json"],
    content: config,
    format: "json",
  });
};
