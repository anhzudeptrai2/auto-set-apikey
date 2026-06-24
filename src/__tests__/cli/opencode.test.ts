import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as fsUtils from "../../utils/fs";
import { configureOpenCode } from "../../cli/opencode";

let tmpDir: string;
let homeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "opencode-test-"));
  homeSpy = spyOn(fsUtils, "home").mockReturnValue(tmpDir);
});

afterEach(() => {
  homeSpy.mockRestore();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const ctx = {
  apiKey: "sk-opencode-key",
  baseUrl: "https://xapi.labpinky.com/",
  installMissing: false,
};

const def = { id: "opencode" as const, label: "OpenCode", description: "", handler: configureOpenCode };

describe("configureOpenCode", () => {
  it("writes opencode.json in ~/.config/opencode/", async () => {
    await configureOpenCode(def, ctx);

    const file = path.join(tmpDir, ".config", "opencode", "opencode.json");
    expect(fs.existsSync(file)).toBe(true);
  });

  it("config contains provider with correct baseURL and apiKey", async () => {
    await configureOpenCode(def, ctx);

    const file = path.join(tmpDir, ".config", "opencode", "opencode.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.provider.labpinky.options.baseURL).toBe(
      "https://xapi.labpinky.com/v1"
    );
    expect(config.provider.labpinky.options.apiKey).toBe("sk-opencode-key");
  });

  it("includes $schema field", async () => {
    await configureOpenCode(def, ctx);

    const file = path.join(tmpDir, ".config", "opencode", "opencode.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.$schema).toBe("https://opencode.ai/config.json");
  });

  it("contains models configuration", async () => {
    await configureOpenCode(def, ctx);

    const file = path.join(tmpDir, ".config", "opencode", "opencode.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    const models = config.provider.labpinky.models;
    expect(models["kr/claude-opus-4.8"]).toBeDefined();
    expect(models["kr/claude-opus-4.7"]).toBeDefined();
    expect(models["kr/claude-sonnet-4.6"]).toBeDefined();
  });

  it("sets model to labpinky/kr/claude-opus-4.8", async () => {
    await configureOpenCode(def, ctx);

    const file = path.join(tmpDir, ".config", "opencode", "opencode.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.model).toBe("labpinky/kr/claude-opus-4.8");
  });

  it("returns the file path as note", async () => {
    const result = await configureOpenCode(def, ctx);
    expect(result.note).toContain("opencode.json");
  });
});
