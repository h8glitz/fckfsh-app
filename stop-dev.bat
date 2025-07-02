@echo off
REM ================================
REM  Stop Backend + Frontend + Tunnel (DEV)
REM ================================

echo Stopping Cloudflare Tunnel...
taskkill /IM cloudflared.exe /F >nul 2>&1

echo Stopping Node.js dev servers (Backend & Frontend)...
taskkill /IM node.exe /F >nul 2>&1

echo All DEV processes terminated.
pause >nul