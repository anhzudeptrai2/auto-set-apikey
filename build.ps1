[CmdletBinding()]
param(
    [ValidateSet("current","win","mac","mac-arm","linux","linux-arm","all")]
    [string]$Target = "all",
    [switch]$Clean
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

function Write-Step($msg, $color = "Cyan") {
    Write-Host ""
    Write-Host ">> $msg" -ForegroundColor $color
}

function Test-Cmd($name) {
    return [bool](Get-Command $name -ErrorAction SilentlyContinue)
}

function Refresh-Path {
    $machine = [System.Environment]::GetEnvironmentVariable("Path","Machine")
    $user    = [System.Environment]::GetEnvironmentVariable("Path","User")
    $bunBin  = Join-Path $env:USERPROFILE ".bun\bin"
    $merged  = @($machine, $user, $bunBin) -join ";"
    $env:Path = $merged
}

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "  Auto Set API Key  -  Build Script" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# 1) Check / install Bun
Write-Step "Kiem tra Bun"
if (-not (Test-Cmd "bun")) {
    Write-Host "  Bun chua co. Dang cai (powershell -c 'irm bun.sh/install.ps1 | iex')..." -ForegroundColor Yellow
    try {
        Invoke-RestMethod https://bun.sh/install.ps1 | Invoke-Expression
    } catch {
        Write-Host "  Cai Bun that bai: $_" -ForegroundColor Red
        Write-Host "  Cai thu cong: https://bun.sh/docs/installation" -ForegroundColor Yellow
        exit 1
    }
    Refresh-Path
    if (-not (Test-Cmd "bun")) {
        Write-Host "  Bun da cai nhung khong thay trong PATH." -ForegroundColor Red
        Write-Host "  Mo PowerShell moi va chay lai script nay." -ForegroundColor Yellow
        exit 1
    }
}
$bunVer = (& bun --version).Trim()
Write-Host "  bun $bunVer" -ForegroundColor Green

# 2) cd to script dir
Push-Location $PSScriptRoot
try {

    # 3) Clean (optional)
    if ($Clean) {
        Write-Step "Dang xoa node_modules + dist"
        if (Test-Path "node_modules") { Remove-Item "node_modules" -Recurse -Force }
        if (Test-Path "dist")         { Remove-Item "dist"         -Recurse -Force }
        if (Test-Path "bun.lock")     { Remove-Item "bun.lock"     -Force }
    }

    # 4) Install deps
    if (-not (Test-Path "node_modules")) {
        Write-Step "Cai dependencies (bun install)"
        & bun install
        if ($LASTEXITCODE -ne 0) { throw "bun install that bai" }
    } else {
        Write-Host "  node_modules da co - bo qua install" -ForegroundColor DarkGray
    }

    # 5) Build
    $scriptName = switch ($Target) {
        "current"  { "build:win" }
        "win"      { "build:win" }
        "mac"      { "build:mac" }
        "mac-arm"  { "build:mac-arm" }
        "linux"    { "build:linux" }
        "linux-arm"{ "build:linux-arm" }
        "all"      { "build:all" }
    }
    Write-Step "Build target: $Target  (script: bun run $scriptName)"
    & bun run $scriptName
    if ($LASTEXITCODE -ne 0) { throw "Build that bai" }

    # 6) Show output
    Write-Step "Output" "Green"
    if (Test-Path "dist") {
        Get-ChildItem dist | ForEach-Object {
            $sizeMB = [math]::Round($_.Length / 1MB, 1)
            Write-Host ("  {0,-40}  {1,8} MB" -f $_.Name, $sizeMB) -ForegroundColor Green
        }
    } else {
        Write-Host "  Khong thay thu muc dist/" -ForegroundColor Red
    }

    Write-Host ""
    Write-Host "Hoan tat." -ForegroundColor Green

} finally {
    Pop-Location
}

if ($Host.Name -eq "ConsoleHost" -and $env:CI -ne "true") {
    Write-Host ""
    $null = Read-Host "Nhan Enter de thoat"
}
