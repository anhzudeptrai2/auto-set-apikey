import path from "node:path";
import { home, backupIfExists, writeJson } from "../utils/fs";
import type { CliHandler } from "../types";

export const configureClaude: CliHandler = async (_def, ctx) => {
  const file = path.join(home(), ".claude", "settings.json");
  backupIfExists(file);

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

  writeJson(file, config);
  return { note: file };
};
