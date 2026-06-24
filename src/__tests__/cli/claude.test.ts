import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as fsUtils from "../../utils/fs";
import { configureClaude } from "../../cli/claude";

let tmpDir: string;
let homeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "claude-test-"));
  homeSpy = spyOn(fsUtils, "home").mockReturnValue(tmpDir);
});

afterEach(() => {
  homeSpy.mockRestore();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const ctx = {
  apiKey: "sk-test-key-12345",
  baseUrl: "https://xapi.labpinky.com/",
  installMissing: false,
};

const def = { id: "claude" as const, label: "Claude Code", description: "", handler: configureClaude };

describe("configureClaude", () => {
  it("writes settings.json in ~/.claude/", async () => {
    await configureClaude(def, ctx);

    const file = path.join(tmpDir, ".claude", "settings.json");
    expect(fs.existsSync(file)).toBe(true);

    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.env.ANTHROPIC_AUTH_TOKEN).toBe("sk-test-key-12345");
    expect(config.env.ANTHROPIC_BASE_URL).toBe("https://xapi.labpinky.com/");
  });

  it("sets the expected model and telemetry config", async () => {
    await configureClaude(def, ctx);

    const file = path.join(tmpDir, ".claude", "settings.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.env.CLAUDE_CODE_ENABLE_TELEMETRY).toBe("0");
    expect(config.model).toBe("opus");
    expect(config.theme).toBe("dark");
  });

  it("includes availableModels and fallbackModels", async () => {
    await configureClaude(def, ctx);

    const file = path.join(tmpDir, ".claude", "settings.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.availableModels).toBeArray();
    expect(config.availableModels.length).toBeGreaterThan(0);
    expect(config.fallbackModels).toBeArray();
    expect(config.fallbackModels.length).toBeGreaterThan(0);
  });

  it("sets bypassPermissions mode", async () => {
    await configureClaude(def, ctx);

    const file = path.join(tmpDir, ".claude", "settings.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.permissions.defaultMode).toBe("bypassPermissions");
    expect(config.permissions.skipDangerousModePermissionPrompt).toBe(true);
  });

  it("returns the file path as note", async () => {
    const result = await configureClaude(def, ctx);
    expect(result.note).toContain(".claude");
    expect(result.note).toContain("settings.json");
  });
});
