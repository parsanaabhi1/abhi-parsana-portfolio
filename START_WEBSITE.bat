@echo off
setlocal
cd /d "%~dp0"
echo ============================================================
echo   ABHI PARSANA - 3D ARTIST PORTFOLIO
echo ============================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install a current Node.js LTS version, then run this file again.
  echo https://nodejs.org/
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js LTS with npm enabled.
  pause
  exit /b 1
)
echo [1/3] Checking for the optional original cheetah mesh...
node scripts\prepare-cheetah-assets.mjs
if errorlevel 1 echo WARNING: The optional original mesh is unavailable. The built-in procedural wireframe cheetah will be used.
echo.
if not exist node_modules\ (
  echo [2/3] Installing project dependencies. This step needs internet access...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed. Check your network and npm registry access, then retry.
    pause
    exit /b 1
  )
) else (
  echo [2/3] Existing dependencies found.
)
echo [3/3] Starting the website...
call npm run dev -- --open
pause
endlocal
