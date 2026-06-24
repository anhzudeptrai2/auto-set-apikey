import { describe, it, expect, spyOn, beforeEach, afterEach } from "bun:test";
import { configureCline } from "../../cli/cline";

describe("configureCline", () => {
  const ctx = {
    apiKey: "sk-cline-key",
    baseUrl: "https://xapi.labpinky.com/",
    installMissing: false,
  };

  let logSpy: ReturnType<typeof spyOn>;

  beforeEach(() => {
    logSpy = spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
  });

  it("returns note indicating manual instructions", async () => {
    const result = await configureCline(
      { id: "cline", label: "Cline", description: "", handler: configureCline },
      ctx
    );
    expect(result.note).toContain("thu cong");
  });

  it("prints instructions to console", async () => {
    await configureCline(
      { id: "cline", label: "Cline", description: "", handler: configureCline },
      ctx
    );
    expect(logSpy).toHaveBeenCalled();
    const allOutput = logSpy.mock.calls.map((c: unknown[]) => String(c[0])).join("\n");
    expect(allOutput).toContain("VSCode");
  });

  it("includes the base URL with /v1 in the instructions", async () => {
    await configureCline(
      { id: "cline", label: "Cline", description: "", handler: configureCline },
      ctx
    );
    const allOutput = logSpy.mock.calls.map((c: unknown[]) => String(c[0])).join("\n");
    expect(allOutput).toContain("https://xapi.labpinky.com/v1");
  });

  it("strips trailing slashes from base URL", async () => {
    await configureCline(
      { id: "cline", label: "Cline", description: "", handler: configureCline },
      { ...ctx, baseUrl: "https://example.com///" }
    );
    const allOutput = logSpy.mock.calls.map((c: unknown[]) => String(c[0])).join("\n");
    expect(allOutput).toContain("https://example.com/v1");
    expect(allOutput).not.toContain("///v1");
  });
});
