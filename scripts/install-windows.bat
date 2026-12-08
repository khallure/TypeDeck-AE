@echo off
setlocal
echo Installing TypeDeck.jsx to Adobe After Effects ScriptUI Panels...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-windows.ps1" -Scope User
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo User-scope install did not complete. Trying System-scope...
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-windows.ps1" -Scope System
)
echo.
pause
