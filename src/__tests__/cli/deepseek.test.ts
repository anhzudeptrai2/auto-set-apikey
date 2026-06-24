import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as fsUtils from "../../utils/fs";
import { configureDeepSeek } from "../../cli/deepseek";

let tmpDir: string;
let homeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "deepseek-test-"));
  homeSpy = spyOn(fsUtils, "home").mockReturnValue(tmpDir);
});

afterEach(() => {
  homeSpy.mockRestore();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const ctx = {
  apiKey: "sk-deepseek-key",
  baseUrl: "https://xapi.labpinky.com/",
  installMissing: false,
};

const def = { id: "deepseek-tui" as const, label: "DeepSeek TUI", description: "", handler: configureDeepSeek };

describe("configureDeepSeek", () => {
  it("writes .env file in ~/.deepseek/", async () => {
    await configureDeepSeek(def, ctx);

    const envFile = path.join(tmpDir, ".deepseek", ".env");
    expect(fs.existsSync(envFile)).toBe(true);
  });

  it("env file contains API key, base URL, and model", async () => {
    await configureDeepSeek(def, ctx);

    const content = fs.readFileSync(
      path.join(tmpDir, ".deepseek", ".env"),
      "utf8"
    );
    expect(content).toContain("OPENAI_API_KEY=sk-deepseek-key");
    expect(content).toContain("OPENAI_BASE_URL=https://xapi.labpinky.com/v1");
    expect(content).toContain("OPENAI_MODEL=kr/claude-opus-4.8");
  });

  it("strips trailing slashes before appending /v1", async () => {
    await configureDeepSeek(def, { ...ctx, baseUrl: "https://example.com///" });

    const content = fs.readFileSync(
      path.join(tmpDir, ".deepseek", ".env"),
      "utf8"
    );
    expect(content).toContain("OPENAI_BASE_URL=https://example.com/v1");
  });

  it("returns the env file path as note", async () => {
    const result = await configureDeepSeek(def, ctx);
    expect(result.note).toContain(".deepseek");
    expect(result.note).toContain(".env");
  });
});
