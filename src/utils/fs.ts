import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import pc from "picocolors";

export function home(): string {
  return os.homedir();
}

export function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function backupIfExists(file: string) {
  if (!fs.existsSync(file)) return;
  const stamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, "")
    .replace(/\..+/, "");
  const bak = `${file}.bak-${stamp}`;
  fs.copyFileSync(file, bak);
  console.log(pc.dim(`   backup -> ${bak}`));
}

export function writeUtf8(file: string, content: string) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, content, { encoding: "utf8", mode: 0o600 });
}

export function writeJson(file: string, obj: unknown) {
  writeUtf8(file, JSON.stringify(obj, null, 2));
}
