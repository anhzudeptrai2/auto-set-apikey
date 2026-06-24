import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import pc from "picocolors";

export function home(): string {
  return os.homedir();
}

export function ensureDir(dir: string) {
  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to create directory ${dir}: ${msg}`);
  }
}

export function backupIfExists(file: string) {
  if (!fs.existsSync(file)) return;
  const stamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, "")
    .replace(/\..+/, "");
  const bak = `${file}.bak-${stamp}`;
  try {
    fs.copyFileSync(file, bak);
    console.log(pc.dim(`   backup -> ${bak}`));
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.log(pc.yellow(`   WARNING: backup failed for ${file}: ${msg}`));
  }
}

export function writeUtf8(file: string, content: string) {
  ensureDir(path.dirname(file));
  try {
    fs.writeFileSync(file, content, { encoding: "utf8" });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to write ${file}: ${msg}`);
  }
}

export function writeJson(file: string, obj: unknown) {
  writeUtf8(file, JSON.stringify(obj, null, 2));
}
