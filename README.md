# Auto Set API Key — Multi-CLI Configurator

One-click setup API key + (tùy chọn) tự động cài CLI cho hàng loạt AI coding tool: **Claude Code**, **OpenAI Codex**, **Qwen Code**, **OpenCode**, **Cline (hướng dẫn)**, và slot mở rộng cho Hermes / OpenClaw / DeepSeek TUI.

Đóng gói thành **single executable** chạy được trên **Windows / macOS / Linux** (không cần cài Bun/Node để dùng — chỉ cần Node + npm nếu muốn auto-install các CLI).

## Tính năng

- Menu tương tác (checkbox) — chọn nhiều CLI cùng lúc
- Tự động `npm i -g <package>` nếu CLI chưa cài (có thể tắt)
- Backup file config cũ trước khi ghi đè (`*.bak-YYYYMMDDhhmmss`)
- Cấu hình base URL tùy ý (mặc định `https://xapi.labpinky.com/`)
- Mã hóa input API key bằng `password` prompt
- Cross-platform: 1 codebase → 5 binary (win-x64, mac-x64, mac-arm64, linux-x64, linux-arm64)

## Cấu trúc project

```
src/
  index.ts          # entry: banner, prereq check, menu, dispatch
  registry.ts       # danh sách CLI + handler tương ứng
  configure.ts      # auto-install + gọi handler
  types.ts          # type definitions
  utils/
    node.ts         # check Node/npm có sẵn không
    install.ts      # `npm i -g` streaming + which/where
    fs.ts           # backup, write json/utf8, ensureDir
  cli/
    claude.ts       # ~/.claude/settings.json
    codex.ts        # ~/.codex/auth.json + config.toml
    qwen.ts         # ~/.qwen/.env
    opencode.ts     # ~/.config/opencode/opencode.json
    cline.ts        # in hướng dẫn (VSCode extension)
    generic.ts      # fallback cho CLI chưa có format chuẩn
```

## Yêu cầu (chỉ cho người **build**, không phải người **dùng**)

- [Bun](https://bun.sh) >= 1.1 (build tool + runtime)
- Node.js + npm (chỉ cần khi test auto-install)

Người **dùng** binary cuối cùng chỉ cần Node.js + npm nếu muốn auto-install CLI. Nếu chỉ cần ghi config thì không cần gì cả.

## Cài đặt deps + build

### Cách nhanh nhất — Windows (1-click)

Double-click [Build.bat](Build.bat). Script sẽ:
1. Tự động cài Bun nếu chưa có (`irm bun.sh/install.ps1 | iex`)
2. Chạy `bun install`
3. Build binary cho cả 5 platform vào `dist/`

Truyền tham số nếu chỉ muốn build 1 target:

```bat
Build.bat win              :: chỉ build Windows
Build.bat mac              :: chỉ build macOS x64
Build.bat mac-arm           :: macOS Apple Silicon
Build.bat linux             :: Linux x64
Build.bat linux-arm         :: Linux ARM64
Build.bat all               :: tất cả (mặc định)
Build.bat all -Clean        :: xóa node_modules + dist trước khi build
```

### Cách thủ công (mọi OS)

```bash
# Cài Bun (nếu chưa có)
# macOS / Linux:
curl -fsSL https://bun.sh/install | bash
# Windows PowerShell:
irm bun.sh/install.ps1 | iex

# Cài deps
bun install

# Chạy thử (dev mode)
bun run dev

# Build cho từng platform
bun run build:win        # → dist/auto-set-apikey-win.exe
bun run build:mac        # → dist/auto-set-apikey-macos
bun run build:mac-arm    # → dist/auto-set-apikey-macos-arm64
bun run build:linux      # → dist/auto-set-apikey-linux
bun run build:linux-arm  # → dist/auto-set-apikey-linux-arm64

# Build hết (chạy trên 1 OS bất kỳ — Bun cross-compile được)
bun run build:all
```

> Bun build `--compile` ra single binary (~50–90 MB) bao gồm cả runtime, không cần cài thêm gì để chạy.

## Sử dụng

### Cách 1: Chạy binary

Tải binary cho platform của bạn, double-click (Windows) hoặc:

```bash
chmod +x ./auto-set-apikey-macos
./auto-set-apikey-macos
```

Làm theo menu:
1. Nhập API key (mặc định ẩn bằng `*`)
2. Nhập base URL (Enter để dùng `https://xapi.labpinky.com/`)
3. Tick các CLI muốn cấu hình bằng `Space`, xác nhận bằng `Enter`
4. Chọn có muốn auto `npm i -g` các CLI thiếu không

### Cách 2: Dev mode

```bash
bun run dev
```

## File config được tạo ở đâu

| CLI         | File                                                 | Format    |
|-------------|------------------------------------------------------|-----------|
| Claude Code | `~/.claude/settings.json`                            | JSON      |
| Codex CLI   | `~/.codex/auth.json` + `~/.codex/config.toml`        | JSON+TOML |
| Qwen Code   | `~/.qwen/.env`                                       | dotenv    |
| OpenCode    | `~/.config/opencode/opencode.json`                   | JSON      |
| Cline       | (VSCode extension — script chỉ in hướng dẫn paste)   | —         |
| Hermes      | `~/.hermes/config.yaml` + `~/.hermes/.env`           | YAML+env  |
| DeepSeek TUI| `~/.deepseek/.env`                                   | dotenv    |
| OpenClaw    | `~/.openclaw/config.json` *(generic, chưa verify format)* | JSON |

> File cũ luôn được backup thành `*.bak-YYYYMMDDhhmmss` trước khi ghi đè.

## Thêm CLI mới

Edit [src/registry.ts](src/registry.ts), thêm 1 entry vào `CLI_REGISTRY`:

```ts
{
  id: "my-cli",
  label: "My CLI",
  description: "@scope/my-cli",
  npmPackage: "@scope/my-cli",   // bỏ qua nếu không cài qua npm
  binName: "my-cli",
  handler: configureMyCli,        // viết handler trong src/cli/my-cli.ts
}
```

Handler nhận `{ apiKey, baseUrl, installMissing }`, ghi file config bằng helper trong [src/utils/fs.ts](src/utils/fs.ts).

## Lưu ý về một số CLI

- **Cline** là VSCode extension, lưu key trong VSCode settings (đã mã hóa) → không thể ghi từ ngoài, script chỉ in hướng dẫn paste.
- **OpenClaw**: chưa xác nhận được package npm chính thức. Script ghi config dạng generic — khi có info chính xác, update [src/cli/](src/cli/).
- **Codex** dùng OpenAI wire format → proxy phải expose `/v1/chat/completions` chuẩn OpenAI, không phải Anthropic format.

## Gửi cho khách hàng

Khi build xong, trong `dist/` sẽ có 5 binary. Ship cho khách 1 trong 3 cách:

**Cách 1 — Zip riêng theo OS (đơn giản nhất):**
```
auto-set-apikey-windows.zip  → chứa auto-set-apikey-win.exe + README ngắn
auto-set-apikey-macos.zip    → auto-set-apikey-macos + auto-set-apikey-macos-arm64
auto-set-apikey-linux.zip    → auto-set-apikey-linux + auto-set-apikey-linux-arm64
```
Khách tải zip phù hợp với máy → giải nén → chạy.

**Cách 2 — GitHub Release:**
Tạo release trên GitHub, upload 5 binary làm assets, gửi link release cho khách. Tiện cho update version sau này.

**Cách 3 — 1 file zip duy nhất:**
Bỏ hết 5 binary vào 1 zip, kèm `README-USER.md` ghi rõ chạy file nào theo OS. Phù hợp khi khách kỹ thuật.

### Lưu ý quan trọng khi ship

- **macOS Gatekeeper**: binary không sign sẽ bị chặn. Khách phải `xattr -d com.apple.quarantine ./auto-set-apikey-macos` hoặc System Settings → Privacy & Security → Allow. Để professional, cần Apple Developer ID ($99/năm) để code-sign + notarize.
- **Windows SmartScreen**: exe không sign sẽ hiện cảnh báo "Windows protected your PC" → khách bấm "More info" → "Run anyway". Để bỏ cảnh báo cần code-signing certificate (~$200-400/năm).
- **Linux**: cần `chmod +x` trước khi chạy.
- **Antivirus**: binary Bun đôi khi bị false-positive (phổ biến với pkg/nexe/bun-compiled). Whitelist hoặc upload VirusTotal scan kèm để khách yên tâm.

### Tham số nâng cao (sẽ thêm sau)

Hiện tại app chạy interactive. Nếu cần non-interactive (pass `--api-key`, `--cli claude,codex` để gọi từ CI), nói mình thêm.
