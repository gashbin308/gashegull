@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js 22.13 or newer, then try again.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js with npm included, then try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing Flower Shop dependencies...
  call npm install
  if errorlevel 1 goto failed
)

echo Checking local credentials...
node server\setup-env.js
if errorlevel 1 goto failed

call npm run seed
if errorlevel 1 goto failed

echo Starting Flower Shop. Keep the server window open.
start "Flower Shop Server" cmd /k "npm start"
timeout /t 3 /nobreak >nul
start "" "http://localhost:3000/home.html"
echo.
echo The site is open. The server runs in the separate Flower Shop Server window.
echo Your generated admin password is shown above and saved in .env.
pause
exit /b 0

:failed
echo Flower Shop could not start. Read the message above, then try again.
pause
exit /b 1
