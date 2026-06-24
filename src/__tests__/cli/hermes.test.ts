import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as fsUtils from "../../utils/fs";
import { configureHermes } from "../../cli/hermes";

let tmpDir: string;
let homeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "hermes-test-"));
  homeSpy = spyOn(fsUtils, "home").mockReturnValue(tmpDir);
});

afterEach(() => {
  homeSpy.mockRestore();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const ctx = {
  apiKey: "sk-hermes-key",
  baseUrl: "https://xapi.labpinky.com/",
  installMissing: false,
};

const def = { id: "hermes" as const, label: "Hermes", description: "", handler: configureHermes };

describe("configureHermes", () => {
  it("writes config.yaml in ~/.hermes/", async () => {
    await configureHermes(def, ctx);

    const configFile = path.join(tmpDir, ".hermes", "config.yaml");
    expect(fs.existsSync(configFile)).toBe(true);
    const yaml = fs.readFileSync(configFile, "utf8");
    expect(yaml).toContain("model:");
    expect(yaml).toContain("kr/claude-opus-4.8");
    expect(yaml).toContain("https://xapi.labpinky.com/v1");
  });

  it("writes .env in ~/.hermes/ with the API key", async () => {
    await configureHermes(def, ctx);

    const envFile = path.join(tmpDir, ".hermes", ".env");
    expect(fs.existsSync(envFile)).toBe(true);
    const env = fs.readFileSync(envFile, "utf8");
    expect(env).toContain("OPENAI_API_KEY=sk-hermes-key");
  });

  it("strips trailing slashes from base URL", async () => {
    await configureHermes(def, { ...ctx, baseUrl: "https://example.com///" });

    const yaml = fs.readFileSync(
      path.join(tmpDir, ".hermes", "config.yaml"),
      "utf8"
    );
    expect(yaml).toContain("https://example.com/v1");
  });

  it("returns note mentioning both files", async () => {
    const result = await configureHermes(def, ctx);
    expect(result.note).toContain("config.yaml");
    expect(result.note).toContain(".env");
  });
});
