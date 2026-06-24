#!/usr/bin/env bun
import { checkbox, input, password, confirm } from "@inquirer/prompts";
import pc from "picocolors";
import { CLI_REGISTRY, type CliId } from "./registry";
import { ensureNodeAndNpm } from "./utils/node";
import { configureCli } from "./configure";

function banner() {
  const line = "=".repeat(56);
  console.log("");
  console.log(pc.cyan(line));
  console.log(pc.cyan("  Auto Set API Key  -  Multi-CLI Configurator"));
  console.log(pc.cyan("  Claude / Codex / Qwen / OpenCode / ..."));
  console.log(pc.cyan(line));
  console.log("");
}

async function main() {
  banner();

  const node = await ensureNodeAndNpm();
  if (!node.ok) {
    console.log(pc.red("Khong tim thay Node.js / npm."));
    console.log("");
    console.log(pc.yellow("Huong dan cai dat:"));
    console.log("  - Windows / macOS / Linux:  https://nodejs.org/en/download");
    console.log("  - Hoac dung nvm:            https://github.com/nvm-sh/nvm");
    console.log("");
    const cont = await confirm({
      message: "Tiep tuc ma khong cai CLI (chi ghi config)?",
      default: false,
    });
    if (!cont) process.exit(1);
  } else {
    console.log(pc.dim(`  node: ${node.nodeVersion}    npm: ${node.npmVersion}`));
    console.log("");
  }

  const apiKey = await password({
    message: "Nhap API Key (vd: sk-xxxxxxxx):",
    mask: "*",
    validate: (v) => (v.trim().length >= 10 ? true : "API key qua ngan"),
  });

  const baseUrl = await input({
    message: "Base URL (Enter de dung mac dinh):",
    default: "https://xapi.labpinky.com/",
    validate: (v) => {
      const url = v.trim();
      try {
        const parsed = new URL(url);
        if (!["https:", "http:"].includes(parsed.protocol)) {
          return "URL phai bat dau bang https:// hoac http://";
        }
        return true;
      } catch {
        return "URL khong hop le";
      }
    },
  });

  if (baseUrl.trim().startsWith("http://")) {
    console.log(
      pc.yellow(
        "  CANH BAO: Dang dung HTTP (khong ma hoa). API key se duoc gui khong bao mat!"
      )
    );
    console.log(
      pc.yellow("  Nen dung HTTPS de bao ve API key khi truyen qua mang.")
    );
    const cont = await confirm({
      message: "Van tiep tuc voi HTTP?",
      default: false,
    });
    if (!cont) process.exit(1);
  }

  const choices = CLI_REGISTRY.map((c) => ({
    name: `${c.label}  ${pc.dim("- " + c.description)}`,
    value: c.id,
    checked: c.defaultChecked ?? false,
    disabled: c.disabled ? pc.dim(`(${c.disabled})`) : false,
  }));

  const selected = (await checkbox({
    message: "Chon CLI muon cau hinh (Space = chon, Enter = xac nhan):",
    choices,
    required: true,
    pageSize: 12,
  })) as CliId[];

  const installMissing = await confirm({
    message: "Tu dong chay `npm i -g <package>` neu CLI chua cai?",
    default: true,
  });

  console.log("");
  console.log(pc.cyan("--- Bat dau cau hinh ---"));
  console.log("");

  const results: { id: CliId; ok: boolean; note?: string }[] = [];
  for (const id of selected) {
    const def = CLI_REGISTRY.find((c) => c.id === id)!;
    console.log(pc.yellow(`>> ${def.label}`));
    try {
      const r = await configureCli(def, {
        apiKey: apiKey.trim(),
        baseUrl: baseUrl.trim(),
        installMissing: installMissing && node.ok,
      });
      results.push({ id, ok: true, note: r.note });
      console.log(pc.green(`   OK ${r.note ? "- " + r.note : ""}`));
    } catch (e: any) {
      results.push({ id, ok: false, note: e?.message ?? String(e) });
      console.log(pc.red(`   FAIL - ${e?.message ?? e}`));
    }
    console.log("");
  }

  console.log(pc.cyan("--- Ket qua ---"));
  for (const r of results) {
    const tag = r.ok ? pc.green("OK  ") : pc.red("FAIL");
    console.log(`  ${tag}  ${r.id}${r.note ? "  " + pc.dim("(" + r.note + ")") : ""}`);
  }
  console.log("");
  console.log(pc.green("Hoan tat."));

  if (process.platform === "win32") {
    await input({ message: "Nhan Enter de thoat", default: "" });
  }
}

main().catch((e) => {
  if (e?.name === "ExitPromptError") {
    console.log("\n" + pc.dim("Da huy."));
    process.exit(0);
  }
  console.error(pc.red("Loi: "), e);
  process.exit(1);
});
