[CmdletBinding()]
param(
    [string]$ApiKey,
    [string]$BaseUrl = "https://xapi.labpinky.com/"
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

function Write-Section($text, $color = "Cyan") {
    Write-Host ""
    Write-Host $text -ForegroundColor $color
}

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "  Auto Set API Key  -  Claude / Codex / Cursor" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# 1) Nhap API key
if (-not $ApiKey) {
    Write-Host ""
    $secure = Read-Host "Nhap API Key (vd: sk-xxxxxxxx)" -AsSecureString
    $bstr   = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    $ApiKey = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}
$ApiKey = $ApiKey.Trim()
if ($ApiKey.Length -lt 10) {
    Write-Host "API Key khong hop le. Thoat." -ForegroundColor Red
    exit 1
}

# 2) Chon IDE
Write-Host ""
Write-Host "Chon IDE muon cau hinh (co the chon nhieu, cach nhau bang dau phay):"
Write-Host "  1) Claude Code   (auto - khuyen dung)"
Write-Host "  2) Codex CLI     (auto - proxy phai ho tro OpenAI format)"
Write-Host "  3) Cursor        (in huong dan thu cong)"
Write-Host "  4) Tat ca"
$choice = Read-Host "Lua chon [Enter de mac dinh = 1]"
if ([string]::IsNullOrWhiteSpace($choice)) { $choice = "1" }

$doClaude = ($choice -match "1") -or ($choice -match "4")
$doCodex  = ($choice -match "2") -or ($choice -match "4")
$doCursor = ($choice -match "3") -or ($choice -match "4")

function Backup-IfExists {
    param([string]$Path)
    if (Test-Path -LiteralPath $Path) {
        $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
        $bak = "$Path.bak-$stamp"
        Copy-Item -LiteralPath $Path -Destination $bak -Force
        Write-Host "  Backup -> $bak" -ForegroundColor DarkGray
    }
}

function Write-Utf8NoBom {
    param([string]$Path, [string]$Content)
    $enc = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($Path, $Content, $enc)
}

# 3) Claude Code
if ($doClaude) {
    Write-Section "[1/3] Claude Code" "Yellow"
    $claudeDir  = Join-Path $env:USERPROFILE ".claude"
    $claudeFile = Join-Path $claudeDir "settings.json"
    if (-not (Test-Path -LiteralPath $claudeDir)) {
        New-Item -ItemType Directory -Path $claudeDir | Out-Null
    }
    Backup-IfExists $claudeFile

    $config = [ordered]@{
        env = [ordered]@{
            ANTHROPIC_AUTH_TOKEN          = $ApiKey
            ANTHROPIC_BASE_URL            = $BaseUrl
            ANTHROPIC_DEFAULT_HAIKU_MODEL = "kr/claude-sonnet-4.6"
            ANTHROPIC_DEFAULT_OPUS_MODEL  = "kr/claude-opus-4.7"
            ANTHROPIC_DEFAULT_SONNET_MODEL= "kr/claude-opus-4.8"
            CLAUDE_CODE_ENABLE_TELEMETRY  = "0"
        }
        permissions = [ordered]@{
            defaultMode                       = "bypassPermissions"
            skipDangerousModePermissionPrompt = $true
        }
        model           = "opus"
        availableModels = @("kr/claude-opus-4.8","kr/claude-opus-4.7","kr/claude-sonnet-4.6")
        fallbackModels  = @("kr/claude-opus-4.7","kr/claude-sonnet-4.6")
        theme           = "dark"
    }

    $json = $config | ConvertTo-Json -Depth 10
    Write-Utf8NoBom -Path $claudeFile -Content $json
    Write-Host ("  OK  -> {0}" -f $claudeFile) -ForegroundColor Green
}

# 4) Codex CLI
if ($doCodex) {
    Write-Section "[2/3] Codex CLI" "Yellow"
    $codexDir   = Join-Path $env:USERPROFILE ".codex"
    $authFile   = Join-Path $codexDir "auth.json"
    $configFile = Join-Path $codexDir "config.toml"

    if (-not (Test-Path -LiteralPath $codexDir)) {
        New-Item -ItemType Directory -Path $codexDir | Out-Null
    }
    Backup-IfExists $authFile
    Backup-IfExists $configFile

    $authJson = ([ordered]@{ OPENAI_API_KEY = $ApiKey } | ConvertTo-Json)
    Write-Utf8NoBom -Path $authFile -Content $authJson

    $tomlBaseUrl = $BaseUrl.TrimEnd('/') + "/v1"
    $toml = @"
model = "kr/claude-opus-4.8"
model_provider = "labpinky"

[model_providers.labpinky]
name = "LabPinky"
base_url = "$tomlBaseUrl"
wire_api = "chat"
env_key = "OPENAI_API_KEY"
"@
    Write-Utf8NoBom -Path $configFile -Content $toml

    Write-Host ("  OK  -> {0}" -f $authFile)   -ForegroundColor Green
    Write-Host ("  OK  -> {0}" -f $configFile) -ForegroundColor Green
    Write-Host "  Luu y: proxy phai expose endpoint chuan OpenAI (/v1/chat/completions)" -ForegroundColor DarkYellow
}

# 5) Cursor (huong dan thu cong - Cursor luu key trong OS keychain)
if ($doCursor) {
    Write-Section "[3/3] Cursor (huong dan thu cong)" "Yellow"
    $hintBase = $BaseUrl.TrimEnd('/') + "/v1"
    Write-Host "  Cursor ma hoa API key vao Windows Credential Manager," -ForegroundColor DarkGray
    Write-Host "  script khong the ghi truc tiep. Lam thu cong:" -ForegroundColor DarkGray
    Write-Host "    1) Mo Cursor  ->  Ctrl + ,  (mo Settings)" -ForegroundColor White
    Write-Host "    2) Vao tab  Models" -ForegroundColor White
    Write-Host ("    3) Bat  Override OpenAI Base URL  ->  dan:  {0}" -f $hintBase) -ForegroundColor White
    Write-Host "    4) Dan API Key vao o  OpenAI API Key" -ForegroundColor White
    Write-Host "    5) Nhan  Verify  ->  Save" -ForegroundColor White
}

Write-Host ""
Write-Host "Hoan tat." -ForegroundColor Green
Write-Host ""
$null = Read-Host "Nhan Enter de thoat"
