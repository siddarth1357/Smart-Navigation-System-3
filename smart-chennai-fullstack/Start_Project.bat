@echo off
TITLE Smart Chennai Navigator - Multi-Process Launcher
echo ========================================================
echo   🚀 SMART CHENNAI NAVIGATION SYSTEM LAUNCHER
echo ========================================================

:: Get current directory
set BASE_DIR=%~dp0
cd /d "%BASE_DIR%"

echo 📁 Root Directory: %BASE_DIR%

:: 1. Check for folders
if not exist "backend" (
    echo ❌ ERROR: 'backend' folder not found in %BASE_DIR%
    pause
    exit
)
if not exist "frontend" (
    echo ❌ ERROR: 'frontend' folder not found in %BASE_DIR%
    pause
    exit
)

:: 2. Cleanup stuck processes
echo 🧹 Cleaning up any previous stuck sessions...
for /l %%p in (3000,1,3005) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%p ^| findstr LISTENING') do taskkill /f /pid %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5002 ^| findstr LISTENING') do taskkill /f /pid %%a 2>nul
echo ✅ Ports cleared.

:: 3. Start Backend
echo 📦 Starting Backend Engine (Port 5002)...
start "SMART-NAV-BACKEND" cmd /k "cd /d %BASE_DIR%backend && echo Starting Backend... && npm run dev"

:: 4. Wait a bit for backend to start
timeout /t 3 /nobreak >nul

:: 5. Start Frontend
echo 🗺️ Starting Frontend Map Interface (Port 3000)...
start "SMART-NAV-FRONTEND" cmd /k "cd /d %BASE_DIR%frontend && echo Starting Frontend... && npm install && npm start"

echo.
echo ========================================================
echo   🌟 BOOTING SYSTEM...
echo.
echo   1. The Backend terminal will stay open for logs.
echo   2. The Frontend terminal will open your browser.
echo   3. DO NOT close these windows while using the map!
echo ========================================================
echo.
echo This launcher will close in 10 seconds.
timeout /t 10
exit