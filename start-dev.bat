@echo off
REM ================================
REM  Start Backend + Frontend + Tunnel (DEV)
REM ================================

echo Starting Backend...
start "Backend" cmd /k "cd /d %~dp0backend && npm run dev"

echo Starting Frontend...
start "Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Starting Cloudflare Tunnel...
start "Tunnel" cmd /k "cloudflared tunnel run my_tunnel_name"

echo.
echo All services have been started in separate windows.
echo You can close this window or press any key to exit.
pause >nul