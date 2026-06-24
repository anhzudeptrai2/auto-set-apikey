import { execFile } from "node:child_process";
import { promisify } from "node:util";

export const pExecFile = promisify(execFile);
export const isWin = process.platform === "win32";
