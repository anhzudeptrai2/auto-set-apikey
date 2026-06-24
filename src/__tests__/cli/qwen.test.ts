import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as fsUtils from "../../utils/fs";
import { configureQwen } from "../../cli/qwen";

let tmpDir: string;
let homeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "qwen-test-"));
  homeSpy = spyOn(fsUtils, "home").mockReturnValue(tmpDir);
});

afterEach(() => {
  homeSpy.mockRestore();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const ctx = {
  apiKey: "sk-qwen-key",
  baseUrl: "https://xapi.labpinky.com/",
  installMissing: false,
};

const def = { id: "qwen" as const, label: "Qwen", description: "", handler: configureQwen };

describe("configureQwen", () => {
  it("writes .env file in ~/.qwen/", async () => {
    await configureQwen(def, ctx);

    const envFile = path.join(tmpDir, ".qwen", ".env");
    expect(fs.existsSync(envFile)).toBe(true);
  });

  it("env file contains API key and base URL with /v1 suffix", async () => {
    await configureQwen(def, ctx);

    const content = fs.readFileSync(path.join(tmpDir, ".qwen", ".env"), "utf8");
    expect(content).toContain("OPENAI_API_KEY=sk-qwen-key");
    expect(content).toContain("OPENAI_BASE_URL=https://xapi.labpinky.com/v1");
    expect(content).toContain("OPENAI_MODEL=kr/claude-opus-4.8");
  });

  it("strips trailing slashes before appending /v1", async () => {
    await configureQwen(def, { ...ctx, baseUrl: "https://example.com///" });

    const content = fs.readFileSync(path.join(tmpDir, ".qwen", ".env"), "utf8");
    expect(content).toContain("OPENAI_BASE_URL=https://example.com/v1");
  });

  it("returns the env file path as note", async () => {
    const result = await configureQwen(def, ctx);
    expect(result.note).toContain(".qwen");
    expect(result.note).toContain(".env");
  });
});
