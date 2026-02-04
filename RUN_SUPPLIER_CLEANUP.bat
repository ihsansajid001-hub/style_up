@echo off
echo ========================================
echo   SUPPLIER CLEANUP - Auto-delete pending suppliers after 3 days
echo ========================================
echo.

echo Running cleanup script...
echo.

start http://localhost/styleup/backend/api/suppliers/cleanup-pending.php

echo.
echo Cleanup initiated!
echo Check the browser for results.
echo.
echo NOTE: In production, this should run as a daily cron job
echo.
pause
