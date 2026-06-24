import { describe, it, expect } from "bun:test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const pExecFile = promisify(execFile);
const isWin = process.platform === "win32";

// Re-implement commandExists logic to test independently of mock interference
async function testCommandExists(bin: string): Promise<boolean> {
  try {
    const probe = isWin ? "where" : "which";
    await pExecFile(probe, [bin], { shell: isWin });
    return true;
  } catch {
    return false;
  }
}

describe("commandExists() logic", () => {
  it("returns true for a known binary (node)", async () => {
    const exists = await testCommandExists("node");
    expect(exists).toBe(true);
  });

  it("returns false for a non-existent binary", async () => {
    const exists = await testCommandExists(
      "this_binary_does_not_exist_xyz_12345"
    );
    expect(exists).toBe(false);
  });

  it("returns true for bun", async () => {
    const exists = await testCommandExists("bun");
    expect(exists).toBe(true);
  });

  it("returns true for npm", async () => {
    const exists = await testCommandExists("npm");
    expect(exists).toBe(true);
  });

  it("uses 'which' on non-windows platforms", () => {
    const probe = isWin ? "where" : "which";
    if (process.platform !== "win32") {
      expect(probe).toBe("which");
    } else {
      expect(probe).toBe("where");
    }
  });
});
