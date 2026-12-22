@echo off
title CareerPath Launcher
echo Starting CareerPath (Backend + Frontend)...
cd /d "%~dp0"

if not exist "backend\.env" copy "backend\.env.example" "backend\.env" >nul
if not exist "frontend\.env" copy "frontend\.env.example" "frontend\.env" >nul

echo [1/2] Starting Flask API on http://localhost:5000 ...
start "CareerPath Backend" cmd /k "cd /d "%~dp0backend" && venv\Scripts\python.exe -m seed.seed && venv\Scripts\python.exe run.py"

timeout /t 2 /nobreak >nul

echo [2/2] Starting Vite Frontend on http://localhost:5173 ...
start "CareerPath Frontend" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"

echo.
echo Both servers are launching in separate windows!
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:5000/api/health
echo.
pause
