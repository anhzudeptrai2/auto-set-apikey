import type { CliHandler } from "./types";
import { configureClaude } from "./cli/claude";
import { configureCodex } from "./cli/codex";
import { configureQwen } from "./cli/qwen";
import { configureOpenCode } from "./cli/opencode";
import { configureCline } from "./cli/cline";
import { configureHermes } from "./cli/hermes";
import { configureDeepSeek } from "./cli/deepseek";
import { configureGeneric } from "./cli/generic";

export type CliId =
  | "claude"
  | "codex"
  | "qwen"
  | "opencode"
  | "cline"
  | "hermes"
  | "openclaw"
  | "deepseek-tui";

export interface CliDef {
  id: CliId;
  label: string;
  description: string;
  npmPackage?: string;
  binName?: string;
  handler: CliHandler;
  defaultChecked?: boolean;
  disabled?: string;
}

export const CLI_REGISTRY: CliDef[] = [
  {
    id: "claude",
    label: "Claude Code",
    description: "@anthropic-ai/claude-code",
    npmPackage: "@anthropic-ai/claude-code",
    binName: "claude",
    handler: configureClaude,
    defaultChecked: true,
  },
  {
    id: "codex",
    label: "OpenAI Codex CLI",
    description: "@openai/codex",
    npmPackage: "@openai/codex",
    binName: "codex",
    handler: configureCodex,
    defaultChecked: true,
  },
  {
    id: "qwen",
    label: "Qwen Code",
    description: "@qwen-code/qwen-code",
    npmPackage: "@qwen-code/qwen-code",
    binName: "qwen",
    handler: configureQwen,
  },
  {
    id: "opencode",
    label: "OpenCode",
    description: "opencode-ai (sst/opencode)",
    npmPackage: "opencode-ai",
    binName: "opencode",
    handler: configureOpenCode,
  },
  {
    id: "cline",
    label: "Cline (VSCode)",
    description: "VSCode extension - in huong dan thu cong",
    handler: configureCline,
  },
  {
    id: "hermes",
    label: "Hermes Agent",
    description: "~/.hermes/config.yaml + .env",
    handler: configureHermes,
  },
  {
    id: "deepseek-tui",
    label: "DeepSeek TUI",
    description: "deepseek-tui (Rust TUI)",
    npmPackage: "deepseek-tui",
    binName: "deepseek-tui",
    handler: configureDeepSeek,
  },
  {
    id: "openclaw",
    label: "OpenClaw",
    description: "package chua xac nhan - dung generic config",
    handler: (def, ctx) =>
      configureGeneric(def, ctx, { dir: ".openclaw", file: "config.json" }),
    disabled: "chua co package npm chinh thuc",
  },
];
