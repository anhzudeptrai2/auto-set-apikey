import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import pc from "picocolors";

const pExecFile = promisify(execFile);
const isWin = process.platform === "win32";

function isNotFoundError(err: unknown): boolean {
  if (err instanceof Error) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return true;
    if (err.message.includes("not found") || err.message.includes("not recognized")) return true;
  }
  return false;
}

export async function commandExists(bin: string): Promise<boolean> {
  try {
    const probe = isWin ? "where" : "which";
    await pExecFile(probe, [bin], { shell: isWin });
    return true;
  } catch (err: unknown) {
    if (isNotFoundError(err)) return false;
    const exitCode = (err as { code?: number }).code;
    if (typeof exitCode === "number" && exitCode !== 0) return false;
    console.log(pc.yellow(`   WARNING: failed to check if ${bin} exists: ${err instanceof Error ? err.message : String(err)}`));
    return false;
  }
}

export async function ensureCliInstalled(binName: string, pkg: string) {
  if (await commandExists(binName)) {
    console.log(pc.dim(`   [ok] da co ${binName}`));
    return;
  }
  console.log(pc.dim(`   [..] cai ${pkg} (npm i -g ${pkg})`));
  await runStreaming("npm", ["install", "-g", pkg]);
}

function runStreaming(cmd: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const stderrChunks: string[] = [];
    const child = spawn(cmd, args, {
      stdio: ["ignore", "pipe", "pipe"],
      shell: isWin,
    });
    child.stdout.on("data", (b: Buffer) =>
      process.stdout.write(pc.dim("   " + b.toString()))
    );
    child.stderr.on("data", (b: Buffer) => {
      const text = b.toString();
      stderrChunks.push(text);
      process.stderr.write(pc.dim("   " + text));
    });
    child.on("error", (err) => {
      reject(new Error(`Failed to spawn ${cmd}: ${err.message}`));
    });
    child.on("close", (code) => {
      if (code === 0) resolve();
      else {
        const stderr = stderrChunks.join("").trim();
        const detail = stderr ? `\n${stderr}` : "";
        reject(
          new Error(`${cmd} ${args.join(" ")} exited with code ${code}${detail}`)
        );
      }
    });
  });
}
