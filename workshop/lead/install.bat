@echo off
echo ========================================
echo AdFaceBook (Adverra Tool) Installer
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH.
    echo Please install Node.js 18 or higher from https://nodejs.org
    pause
    exit /b 1
)

REM Start backend
echo Starting backend server...
cd backend
if not exist node_modules (
    echo Installing backend dependencies...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo Failed to install dependencies.
        pause
        exit /b 1
    )
)
echo Launching backend server in background...
start /B node server.js
cd ..

REM Wait a moment for server to start
timeout /t 3 /nobreak >nul

REM Provide instructions for loading extension
echo.
echo Backend server started on http://localhost:3000
echo.
echo To load the Chrome extension:
echo 1. Open Google Chrome
echo 2. Navigate to chrome://extensions
echo 3. Enable "Developer mode" (toggle in top right)
echo 4. Click "Load unpacked"
echo 5. Select the "dist" folder from this directory
echo.
echo After loading, click the extension icon in the toolbar to open the tools menu.
echo.
echo For sentiment analysis to work, edit backend\.env and set your OPENROUTER_API_KEY.
echo.
pause
