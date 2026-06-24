import pc from "picocolors";
import type { CliDef } from "./registry";
import type { ConfigureContext } from "./types";
import { ensureCliInstalled } from "./utils/install";

export async function configureCli(def: CliDef, ctx: ConfigureContext) {
  if (def.npmPackage && def.binName && ctx.installMissing) {
    try {
      await ensureCliInstalled(def.binName, def.npmPackage);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(pc.yellow(`   WARNING: install failed for ${def.npmPackage}: ${msg}`));
      console.log(pc.yellow(`   Continuing with config file setup...`));
    }
  }
  return def.handler(def, ctx);
}
