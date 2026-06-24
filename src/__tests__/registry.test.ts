import { describe, it, expect } from "bun:test";
import { CLI_REGISTRY, type CliId, type CliDef } from "../registry";

describe("CLI_REGISTRY", () => {
  it("is a non-empty array", () => {
    expect(Array.isArray(CLI_REGISTRY)).toBe(true);
    expect(CLI_REGISTRY.length).toBeGreaterThan(0);
  });

  it("contains all expected CLI IDs", () => {
    const ids = CLI_REGISTRY.map((c) => c.id);
    const expectedIds: CliId[] = [
      "claude",
      "codex",
      "qwen",
      "opencode",
      "cline",
      "hermes",
      "deepseek-tui",
      "openclaw",
    ];
    for (const id of expectedIds) {
      expect(ids).toContain(id);
    }
  });

  it("every entry has required fields", () => {
    for (const entry of CLI_REGISTRY) {
      expect(entry.id).toBeDefined();
      expect(typeof entry.id).toBe("string");
      expect(entry.label).toBeDefined();
      expect(typeof entry.label).toBe("string");
      expect(entry.description).toBeDefined();
      expect(typeof entry.description).toBe("string");
      expect(typeof entry.handler).toBe("function");
    }
  });

  it("entries with npmPackage also have binName", () => {
    for (const entry of CLI_REGISTRY) {
      if (entry.npmPackage) {
        expect(entry.binName).toBeDefined();
        expect(typeof entry.binName).toBe("string");
      }
    }
  });

  it("claude and codex are defaultChecked", () => {
    const claude = CLI_REGISTRY.find((c) => c.id === "claude");
    const codex = CLI_REGISTRY.find((c) => c.id === "codex");
    expect(claude?.defaultChecked).toBe(true);
    expect(codex?.defaultChecked).toBe(true);
  });

  it("openclaw is disabled", () => {
    const openclaw = CLI_REGISTRY.find((c) => c.id === "openclaw");
    expect(openclaw?.disabled).toBeDefined();
    expect(typeof openclaw?.disabled).toBe("string");
  });

  it("cline has no npmPackage (VSCode extension)", () => {
    const cline = CLI_REGISTRY.find((c) => c.id === "cline");
    expect(cline?.npmPackage).toBeUndefined();
    expect(cline?.binName).toBeUndefined();
  });

  it("has no duplicate IDs", () => {
    const ids = CLI_REGISTRY.map((c) => c.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});
