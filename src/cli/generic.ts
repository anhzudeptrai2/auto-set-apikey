import path from "node:path";
import { home, backupIfExists, writeJson } from "../utils/fs";
import type { CliHandler } from "../types";

interface GenericOpts {
  dir: string;
  file: string;
}

export function configureGeneric(
  _def: unknown,
  ctx: { apiKey: string; baseUrl: string },
  opts: GenericOpts
) {
  const target = path.join(home(), opts.dir, opts.file);
  backupIfExists(target);

  const baseUrl = ctx.baseUrl.replace(/\/+$/, "") + "/v1";
  const config = {
    api_key: ctx.apiKey,
    base_url: baseUrl,
    model: "kr/claude-opus-4.8",
  };

  writeJson(target, config);
  return Promise.resolve({ note: target + " (generic - hay xac nhan format voi tool that)" });
}
