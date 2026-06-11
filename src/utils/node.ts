import { execFile } from "node:child_process";
import { promisify } from "node:util";

const pExecFile = promisify(execFile);

export async function ensureNodeAndNpm(): Promise<{
  ok: boolean;
  nodeVersion?: string;
  npmVersion?: string;
}> {
  try {
    const node = await pExecFile(process.execPath === "node" ? "node" : "node", ["-v"], {
      shell: process.platform === "win32",
    });
    const npm = await pExecFile("npm", ["-v"], {
      shell: process.platform === "win32",
    });
    return {
      ok: true,
      nodeVersion: node.stdout.trim(),
      npmVersion: npm.stdout.trim(),
    };
  } catch {
    try {
      const node = await pExecFile("node", ["-v"], {
        shell: process.platform === "win32",
      });
      const npm = await pExecFile("npm", ["-v"], {
        shell: process.platform === "win32",
      });
      return {
        ok: true,
        nodeVersion: node.stdout.trim(),
        npmVersion: npm.stdout.trim(),
      };
    } catch {
      return { ok: false };
    }
  }
}
