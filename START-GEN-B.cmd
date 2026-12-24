@echo off
cd /d "%~dp0"
node -e "process.exit(parseInt(process.versions.node) >= 24 ? 0 : 1)"
if errorlevel 1 (
 echo Install Node.js 24 or newer and reopen this file.
 pause
 exit /b 1
)
if not exist node_modules (
 call npm ci
 if errorlevel 1 goto fail
)
call npm run build
if errorlevel 1 goto fail
start "" /b powershell -NoProfile -Command "Start-Sleep 2; Start-Process http://127.0.0.1:4173"
call npm start
:fail
pause
