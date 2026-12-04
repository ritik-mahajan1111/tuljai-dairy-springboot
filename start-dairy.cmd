@echo off
REM ==========================================================
REM  Tuljai Dairy - start Spring Boot backend + React frontend
REM  Double-click this file. Two windows will open - keep them open.
REM ==========================================================
cd /d "%~dp0"

echo Starting backend (Spring Boot, port 5000)...
start "Tuljai Dairy - Backend" /D "%~dp0springboot-backend" cmd /k .\mvnw.cmd spring-boot:run

echo Starting frontend (React, port 5173)...
if not exist "%~dp0react-frontend\node_modules" (
  start "Tuljai Dairy - Frontend" /D "%~dp0react-frontend" cmd /k "npm install && npm run dev -- --port 5173 --strictPort"
) else (
  start "Tuljai Dairy - Frontend" /D "%~dp0react-frontend" cmd /k npm run dev -- --port 5173 --strictPort
)

echo Waiting for the backend to be ready...
set /a tries=0
:wait
set /a tries+=1
timeout /t 3 /nobreak >nul
curl -s -o nul http://localhost:5000/ && goto ready
if %tries% lss 40 goto wait
echo Backend did not start - check the "Tuljai Dairy - Backend" window for errors.
pause
exit /b 1

:ready
echo Ready! Opening http://localhost:5173
start "" http://localhost:5173
