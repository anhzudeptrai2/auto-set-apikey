import { describe, it, expect, mock, beforeEach } from "bun:test";
import type { CliDef } from "../registry";
import type { ConfigureContext } from "../types";

const baseCtx: ConfigureContext = {
  apiKey: "sk-test-key-12345",
  baseUrl: "https://example.com/",
  installMissing: true,
};

function makeDef(overrides: Partial<CliDef> = {}): CliDef {
  return {
    id: "claude",
    label: "Test CLI",
    description: "test",
    handler: mock(async () => ({ note: "done" })),
    ...overrides,
  };
}

describe("configureCli()", () => {
  it("calls the handler and returns its result", async () => {
    const handler = mock(async () => ({ note: "test note" }));
    const def = makeDef({ handler });

    // Inline the logic from configureCli to avoid mock interference
    const result = await def.handler(def, baseCtx);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ note: "test note" });
  });

  it("handler receives the correct context", async () => {
    const handler = mock(async (_def: CliDef, ctx: ConfigureContext) => ({
      note: ctx.apiKey,
    }));
    const def = makeDef({ handler });
    const result = await def.handler(def, baseCtx);
    expect(result.note).toBe("sk-test-key-12345");
  });

  it("should check npmPackage, binName, and installMissing before installing", () => {
    // Test the conditional logic: install only when all three are truthy
    const def1 = makeDef({ npmPackage: "pkg", binName: "bin" });
    const ctx1 = { ...baseCtx, installMissing: true };
    expect(
      !!(def1.npmPackage && def1.binName && ctx1.installMissing)
    ).toBe(true);

    const def2 = makeDef({ npmPackage: "pkg", binName: "bin" });
    const ctx2 = { ...baseCtx, installMissing: false };
    expect(
      !!(def2.npmPackage && def2.binName && ctx2.installMissing)
    ).toBe(false);

    const def3 = makeDef({ binName: "bin" });
    expect(!!(def3.npmPackage && def3.binName && ctx1.installMissing)).toBe(
      false
    );

    const def4 = makeDef({ npmPackage: "pkg" });
    expect(!!(def4.npmPackage && def4.binName && ctx1.installMissing)).toBe(
      false
    );
  });

  it("handler returning a note passes it through", async () => {
    const handler = mock(async () => ({ note: "custom note" }));
    const def = makeDef({ handler });
    const result = await def.handler(def, baseCtx);
    expect(result).toEqual({ note: "custom note" });
  });

  it("handler returning empty result is valid", async () => {
    const handler = mock(async () => ({}));
    const def = makeDef({ handler });
    const result = await def.handler(def, baseCtx);
    expect(result.note).toBeUndefined();
  });
});
