@echo off
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║     CREATING TEST CUSTOMER WITH SAMPLE ORDERS              ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Copy the script to XAMPP directory
echo Copying script to XAMPP...
copy backend\create-sample-orders.php C:\xampp\htdocs\styleup-api\create-sample-orders.php >nul 2>&1

REM Run the script
echo Running script...
echo.
cd C:\xampp\htdocs\styleup-api
php create-sample-orders.php

echo.
echo ════════════════════════════════════════════════════════════
echo Press any key to close...
pause >nul
