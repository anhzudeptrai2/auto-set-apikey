import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as fsUtils from "../../utils/fs";
import { configureCodex } from "../../cli/codex";

let tmpDir: string;
let homeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "codex-test-"));
  homeSpy = spyOn(fsUtils, "home").mockReturnValue(tmpDir);
});

afterEach(() => {
  homeSpy.mockRestore();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const ctx = {
  apiKey: "sk-codex-key",
  baseUrl: "https://xapi.labpinky.com/",
  installMissing: false,
};

const def = { id: "codex" as const, label: "Codex", description: "", handler: configureCodex };

describe("configureCodex", () => {
  it("writes auth.json with the API key", async () => {
    await configureCodex(def, ctx);

    const authFile = path.join(tmpDir, ".codex", "auth.json");
    expect(fs.existsSync(authFile)).toBe(true);
    const auth = JSON.parse(fs.readFileSync(authFile, "utf8"));
    expect(auth.OPENAI_API_KEY).toBe("sk-codex-key");
  });

  it("writes config.toml with base_url ending in /v1", async () => {
    await configureCodex(def, ctx);

    const configFile = path.join(tmpDir, ".codex", "config.toml");
    expect(fs.existsSync(configFile)).toBe(true);
    const toml = fs.readFileSync(configFile, "utf8");
    expect(toml).toContain("https://xapi.labpinky.com/v1");
    expect(toml).toContain('model = "kr/claude-opus-4.8"');
    expect(toml).toContain("[model_providers.labpinky]");
  });

  it("strips trailing slashes from base URL before appending /v1", async () => {
    await configureCodex(def, { ...ctx, baseUrl: "https://example.com///" });

    const toml = fs.readFileSync(
      path.join(tmpDir, ".codex", "config.toml"),
      "utf8"
    );
    expect(toml).toContain("https://example.com/v1");
    expect(toml).not.toContain("///v1");
  });

  it("returns note mentioning both files", async () => {
    const result = await configureCodex(def, ctx);
    expect(result.note).toContain("auth.json");
    expect(result.note).toContain("config.toml");
  });
});
