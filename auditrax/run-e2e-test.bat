@echo off
REM Start development server in background
echo Starting development server...
start "Auditrax Dev Server" npm run dev

REM Wait for server to start
timeout /t 10 /nobreak

REM Run e2e tests
echo Running end-to-end tests...
node e2e-test.js

REM Keep console open
pause
