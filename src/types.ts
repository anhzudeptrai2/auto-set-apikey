import type { CliDef } from "./registry";

export interface ConfigureContext {
  apiKey: string;
  baseUrl: string;
  installMissing: boolean;
}

export interface ConfigureResult {
  note?: string;
}

export type CliHandler = (
  def: CliDef,
  ctx: ConfigureContext
) => Promise<ConfigureResult>;
