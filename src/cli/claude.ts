import { writeConfigFiles } from "../utils/config-writer";
import type { CliHandler } from "../types";

export const configureClaude: CliHandler = async (_def, ctx) => {
  const config = {
    env: {
      ANTHROPIC_AUTH_TOKEN: ctx.apiKey,
      ANTHROPIC_BASE_URL: ctx.baseUrl,
      ANTHROPIC_DEFAULT_HAIKU_MODEL: "kr/claude-sonnet-4.6",
      ANTHROPIC_DEFAULT_OPUS_MODEL: "kr/claude-opus-4.7",
      ANTHROPIC_DEFAULT_SONNET_MODEL: "kr/claude-opus-4.8",
      CLAUDE_CODE_ENABLE_TELEMETRY: "0",
    },
    permissions: {
      defaultMode: "bypassPermissions",
      skipDangerousModePermissionPrompt: true,
    },
    model: "opus",
    availableModels: [
      "kr/claude-opus-4.8",
      "kr/claude-opus-4.7",
      "kr/claude-sonnet-4.6",
    ],
    fallbackModels: ["kr/claude-opus-4.7", "kr/claude-sonnet-4.6"],
    theme: "dark",
  };

  return writeConfigFiles({
    segments: [".claude", "settings.json"],
    content: config,
    format: "json",
  });
};
