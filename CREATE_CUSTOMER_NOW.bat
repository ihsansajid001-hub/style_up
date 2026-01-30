@echo off
echo.
echo ════════════════════════════════════════════════════════════
echo          CREATING CUSTOMER ACCOUNT IN DATABASE
echo ════════════════════════════════════════════════════════════
echo.

REM Copy the script to XAMPP directory
echo [1/2] Copying script to XAMPP...
copy backend\create-sample-orders.php C:\xampp\htdocs\styleup-api\create-sample-orders.php >nul 2>&1

REM Run the script
echo [2/2] Creating customer account...
echo.
cd C:\xampp\htdocs\styleup-api
php create-sample-orders.php

echo.
echo ════════════════════════════════════════════════════════════
echo.
echo ✅ DONE! You can now login with:
echo.
echo    Email:    customer@styleup.com
echo    Password: customer123
echo    URL:      http://localhost:5174/login
echo.
echo ════════════════════════════════════════════════════════════
echo.
pause
