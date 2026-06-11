@echo off
setlocal
chcp 65001 >nul
title Auto Set API Key

REM Launcher cho Setup-ApiKey.ps1 - bypass ExecutionPolicy
set "SCRIPT_DIR=%~dp0"
set "PS_SCRIPT=%SCRIPT_DIR%Setup-ApiKey.ps1"

if not exist "%PS_SCRIPT%" (
    echo [LOI] Khong tim thay Setup-ApiKey.ps1 trong cung thu muc.
    pause
    exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%PS_SCRIPT%" %*

endlocal
