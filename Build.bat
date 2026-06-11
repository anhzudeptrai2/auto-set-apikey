@echo off
setlocal
chcp 65001 >nul
title Auto Set API Key - Build

set "SCRIPT_DIR=%~dp0"
set "PS_SCRIPT=%SCRIPT_DIR%build.ps1"

if not exist "%PS_SCRIPT%" (
    echo [LOI] Khong tim thay build.ps1 trong cung thu muc.
    pause
    exit /b 1
)

REM Truyen tham so: %1 = target (win/mac/linux/all), %2 = -Clean (optional)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%PS_SCRIPT%" %*

endlocal
