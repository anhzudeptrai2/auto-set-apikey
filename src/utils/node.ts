import { execFile } from "node:child_process";
import { promisify } from "node:util";
import pc from "picocolors";

const pExecFile = promisify(execFile);
const shellOpt = process.platform === "win32";

function isNotFoundError(err: unknown): boolean {
  if (err instanceof Error) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return true;
    if (err.message.includes("not found") || err.message.includes("not recognized")) return true;
  }
  return false;
}

async function getVersion(cmd: string, args: string[]): Promise<string> {
  const result = await pExecFile(cmd, args, { shell: shellOpt });
  return result.stdout.trim();
}

export async function ensureNodeAndNpm(): Promise<{
  ok: boolean;
  nodeVersion?: string;
  npmVersion?: string;
}> {
  let nodeVersion: string;
  try {
    nodeVersion = await getVersion("node", ["-v"]);
  } catch (err: unknown) {
    if (isNotFoundError(err)) {
      return { ok: false };
    }
    console.log(pc.yellow(`   WARNING: node check failed unexpectedly: ${err instanceof Error ? err.message : String(err)}`));
    return { ok: false };
  }

  let npmVersion: string;
  try {
    npmVersion = await getVersion("npm", ["-v"]);
  } catch (err: unknown) {
    if (isNotFoundError(err)) {
      console.log(pc.yellow(`   WARNING: node found (${nodeVersion}) but npm is not available`));
      return { ok: false };
    }
    console.log(pc.yellow(`   WARNING: npm check failed unexpectedly: ${err instanceof Error ? err.message : String(err)}`));
    return { ok: false };
  }

  return { ok: true, nodeVersion, npmVersion };
}
