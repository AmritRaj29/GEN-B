@echo off
setlocal DisableDelayedExpansion
pushd "%~dp0" || exit /b 1
node -e "process.exit(parseInt(process.versions.node) >= 24 ? 0 : 1)"
if errorlevel 1 (
 echo Install Node.js 24 or newer and reopen this file.
 goto fail
)
if exist "portable.cjs" if exist "node_modules\.prisma\client\query_compiler_bg.wasm" if exist "dist\index.html" goto portable
if not exist "node_modules\typescript\bin\tsc" goto install
if not exist "node_modules\prisma\build\index.js" goto install
if not exist "node_modules\vite\bin\vite.js" goto install
if exist "node_modules\express\package.json" goto build
:install
call npm ci --include=dev
if errorlevel 1 goto fail
:build
call npm run build
if errorlevel 1 goto fail
node api/start.ts --open
if errorlevel 1 goto fail
goto end
:portable
node portable.cjs --open
if errorlevel 1 goto fail
goto end
:fail
echo GEN B could not start. Check the message above.
pause
popd
exit /b 1
:end
popd
