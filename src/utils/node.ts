import { pExecFile, isWin } from "./shell";

export async function ensureNodeAndNpm(): Promise<{
  ok: boolean;
  nodeVersion?: string;
  npmVersion?: string;
}> {
  try {
    const node = await pExecFile("node", ["-v"], { shell: isWin });
    const npm = await pExecFile("npm", ["-v"], { shell: isWin });
    return {
      ok: true,
      nodeVersion: node.stdout.trim(),
      npmVersion: npm.stdout.trim(),
    };
  } catch {
    return { ok: false };
  }
}
