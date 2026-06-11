import type { CliDef } from "./registry";
import type { ConfigureContext } from "./types";
import { ensureCliInstalled } from "./utils/install";

export async function configureCli(def: CliDef, ctx: ConfigureContext) {
  if (def.npmPackage && def.binName && ctx.installMissing) {
    await ensureCliInstalled(def.binName, def.npmPackage);
  }
  return def.handler(def, ctx);
}
