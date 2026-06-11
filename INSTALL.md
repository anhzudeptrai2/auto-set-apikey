# Hướng dẫn cài đặt — Auto Set API Key

Tool tự động cấu hình API key cho các AI coding CLI: Claude Code, Codex, Qwen, OpenCode, Hermes, DeepSeek TUI, Cline.

## Bước 1: Tải file

Vào trang Releases và tải file phù hợp với máy của bạn:

| Hệ điều hành           | File cần tải                          |
|------------------------|---------------------------------------|
| Windows                | `auto-set-apikey-win.exe`             |
| macOS (Intel)          | `auto-set-apikey-macos`               |
| macOS (M1/M2/M3/M4)    | `auto-set-apikey-macos-arm64`         |
| Linux x64              | `auto-set-apikey-linux`               |
| Linux ARM64            | `auto-set-apikey-linux-arm64`         |

## Bước 2: Chạy

### Windows
- Double-click file `auto-set-apikey-win.exe`
- Nếu Windows Defender cảnh báo → bấm `More info` → `Run anyway`

### macOS
Mở Terminal, vào thư mục chứa file, chạy:

```bash
chmod +x auto-set-apikey-macos
./auto-set-apikey-macos
```

Nếu macOS chặn vì "không xác minh được nhà phát triển":
- Vào `System Settings` → `Privacy & Security` → cuộn xuống → bấm `Open Anyway`
- Hoặc chạy lệnh: `xattr -d com.apple.quarantine ./auto-set-apikey-macos`

### Linux
```bash
chmod +x auto-set-apikey-linux
./auto-set-apikey-linux
```

## Bước 3: Làm theo menu

1. **Nhập API key** (dạng `sk-xxxxxxxx`) — ký tự sẽ ẩn bằng `*`
2. **Base URL** — Enter để dùng mặc định
3. **Chọn CLI** muốn cấu hình — dùng phím `Space` để tick, `Enter` để xác nhận
4. **Auto cài CLI?** — chọn `Yes` nếu muốn tool tự `npm i -g` các CLI chưa có

Xong. Mở CLI tương ứng (gõ `claude`, `codex`, `qwen`...) là dùng được.

## Yêu cầu

- **Bắt buộc**: không có gì (binary chạy độc lập)
- **Tùy chọn**: Node.js + npm — chỉ cần nếu muốn tool tự cài CLI. Tải tại [nodejs.org](https://nodejs.org/en/download)

## File config được lưu ở đâu

Tool ghi vào thư mục home của bạn:
- Windows: `C:\Users\<username>\.claude\`, `.codex\`, `.qwen\`, ...
- macOS/Linux: `~/.claude/`, `~/.codex/`, `~/.qwen/`, ...

File cũ (nếu có) luôn được backup thành `*.bak-<timestamp>` trước khi ghi đè.

## Sự cố thường gặp

**Windows Defender báo virus**
Binary chưa được ký (code-signing tốn ~$300/năm). Nếu không yên tâm, có thể xem source code tại repo và tự build.

**`npm: command not found`**
Cần cài Node.js từ [nodejs.org](https://nodejs.org/en/download) trước, hoặc bỏ tick mục "auto-install" trong tool.

**Cline không thấy config**
Cline là extension VSCode, không có file config riêng. Tool sẽ in hướng dẫn paste API key vào VSCode — làm theo các bước hiện trên màn hình.

## Liên hệ

Có vấn đề gì gửi lại cho mình kèm screenshot màn hình terminal.
