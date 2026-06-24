import path from "node:path";
import { home, backupIfExists, writeJson, writeUtf8 } from "./fs";
import type { ConfigureResult } from "../types";

export type WriteFormat = "json" | "utf8";

export interface WriteTarget {
  /** Path segments relative to $HOME (e.g. [".qwen", ".env"]) */
  segments: string[];
  content: string | object;
  format: WriteFormat;
}

/**
 * Write one or more config files with backup + ensureDir, returning a note.
 * Encapsulates the repeated pattern: resolve home path -> backup -> write -> return note.
 */
export function writeConfigFiles(...targets: WriteTarget[]): ConfigureResult {
  const paths: string[] = [];

  for (const t of targets) {
    const filePath = path.join(home(), ...t.segments);
    backupIfExists(filePath);

    if (t.format === "json") {
      writeJson(filePath, t.content);
    } else {
      writeUtf8(filePath, t.content as string);
    }

    paths.push(filePath);
  }

  return { note: paths.join(" + ") };
}
