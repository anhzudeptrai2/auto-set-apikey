import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as fsUtils from "../../utils/fs";
import { configureGeneric } from "../../cli/generic";

let tmpDir: string;
let homeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "generic-test-"));
  homeSpy = spyOn(fsUtils, "home").mockReturnValue(tmpDir);
});

afterEach(() => {
  homeSpy.mockRestore();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const ctx = {
  apiKey: "sk-generic-key",
  baseUrl: "https://xapi.labpinky.com/",
};

describe("configureGeneric", () => {
  it("writes config.json in the specified directory", async () => {
    await configureGeneric(
      { id: "openclaw", label: "OpenClaw", description: "" },
      ctx,
      { dir: ".openclaw", file: "config.json" }
    );

    const file = path.join(tmpDir, ".openclaw", "config.json");
    expect(fs.existsSync(file)).toBe(true);
  });

  it("config contains api_key, base_url with /v1, and model", async () => {
    await configureGeneric(
      { id: "openclaw", label: "OpenClaw", description: "" },
      ctx,
      { dir: ".openclaw", file: "config.json" }
    );

    const file = path.join(tmpDir, ".openclaw", "config.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.api_key).toBe("sk-generic-key");
    expect(config.base_url).toBe("https://xapi.labpinky.com/v1");
    expect(config.model).toBe("kr/claude-opus-4.8");
  });

  it("strips trailing slashes from base URL", async () => {
    await configureGeneric(
      { id: "openclaw", label: "OpenClaw", description: "" },
      { ...ctx, baseUrl: "https://example.com///" },
      { dir: ".openclaw", file: "config.json" }
    );

    const file = path.join(tmpDir, ".openclaw", "config.json");
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.base_url).toBe("https://example.com/v1");
  });

  it("returns a Promise with note containing the file path and generic warning", async () => {
    const result = await configureGeneric(
      { id: "openclaw", label: "OpenClaw", description: "" },
      ctx,
      { dir: ".openclaw", file: "config.json" }
    );
    expect(result.note).toContain(".openclaw");
    expect(result.note).toContain("config.json");
    expect(result.note).toContain("generic");
  });

  it("works with custom dir and file names", async () => {
    await configureGeneric(
      { id: "openclaw", label: "Test", description: "" },
      ctx,
      { dir: ".custom-cli", file: "settings.json" }
    );

    const file = path.join(tmpDir, ".custom-cli", "settings.json");
    expect(fs.existsSync(file)).toBe(true);
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(config.api_key).toBe("sk-generic-key");
  });
});
