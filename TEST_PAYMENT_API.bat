@echo off
echo Testing Payment Method API...
echo.

REM First check if the file exists
if exist "C:\xampp\htdocs\styleup\backend\api\payment-method\get-all.php" (
    echo File exists in XAMPP
) else (
    echo ERROR: File does NOT exist in XAMPP!
    echo Please run COPY_ALL_FIXES_TO_XAMPP.bat first
    pause
    exit /b
)

echo.
echo Opening in browser to see the actual error...
start http://localhost/styleup/backend/api/payment-method/get-all.php

echo.
echo Check the browser to see what error PHP is showing
echo.
pause
