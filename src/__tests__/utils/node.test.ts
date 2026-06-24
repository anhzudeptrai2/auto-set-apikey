import { describe, it, expect } from "bun:test";
import { ensureNodeAndNpm } from "../../utils/node";

describe("ensureNodeAndNpm()", () => {
  it("returns ok: true when node and npm are available", async () => {
    const result = await ensureNodeAndNpm();
    expect(result.ok).toBe(true);
    expect(result.nodeVersion).toBeDefined();
    expect(result.npmVersion).toBeDefined();
  });

  it("nodeVersion starts with 'v'", async () => {
    const result = await ensureNodeAndNpm();
    if (result.ok) {
      expect(result.nodeVersion!.startsWith("v")).toBe(true);
    }
  });

  it("npmVersion is a semver-like string", async () => {
    const result = await ensureNodeAndNpm();
    if (result.ok) {
      expect(result.npmVersion).toMatch(/^\d+\.\d+/);
    }
  });
});
