import { spawn } from "node:child_process";
import pc from "picocolors";
import { pExecFile, isWin } from "./shell";

export async function commandExists(bin: string): Promise<boolean> {
  try {
    const probe = isWin ? "where" : "which";
    await pExecFile(probe, [bin], { shell: isWin });
    return true;
  } catch {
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
    const child = spawn(cmd, args, {
      stdio: ["ignore", "pipe", "pipe"],
      shell: isWin,
    });
    child.stdout.on("data", (b) => process.stdout.write(pc.dim("   " + b.toString())));
    child.stderr.on("data", (b) => process.stderr.write(pc.dim("   " + b.toString())));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(" ")} exit ${code}`));
    });
  });
}
