@echo off
cd /d "%~dp0"
title My portfolio
py -3 --version >nul 2>&1
if not errorlevel 1 (
  py -3 serve.py %*
  goto end
)
python --version >nul 2>&1
if not errorlevel 1 (
  python serve.py %*
  goto end
)
echo Python was not found, so the page is opening straight from the file instead.
start "" "index.html"
:end
pause
