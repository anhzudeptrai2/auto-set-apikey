import pc from "picocolors";
import { normalizeBaseUrl } from "../utils/url";
import type { CliHandler } from "../types";

export const configureCline: CliHandler = async (_def, ctx) => {
  const baseUrl = normalizeBaseUrl(ctx.baseUrl);
  console.log(pc.dim("   Cline la VSCode extension, khong co CLI/config file."));
  console.log(pc.dim("   Cau hinh thu cong:"));
  console.log("     1) Mo VSCode -> mo Cline panel");
  console.log("     2) Settings -> API Provider: OpenAI Compatible");
  console.log(`     3) Base URL: ${pc.cyan(baseUrl)}`);
  console.log(`     4) API Key:  ${pc.cyan("(API key da nhap)")}`);
  console.log(`     5) Model ID: ${pc.cyan("kr/claude-opus-4.8")}`);
  return { note: "huong dan thu cong" };
};
