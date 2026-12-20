@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js LTS first.& pause & exit /b 1)
if not exist "node_modules\@remotion\cli\remotion-cli.js" (
  call npm.cmd install --prefer-offline --ignore-scripts --no-audit --no-fund || goto :fail
)
node launcher.mjs
if errorlevel 1 goto :fail
echo Complete. See the out folder.
pause
exit /b 0
:fail
echo Could not complete this job. Check the first error shown above.
pause
exit /b 1
