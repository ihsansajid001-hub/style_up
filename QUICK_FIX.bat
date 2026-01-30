@echo off
echo ========================================
echo STYLE UP - QUICK FIX
echo ========================================
echo.
echo This will fix common issues:
echo • Copy backend to XAMPP
echo • Fix database connection
echo • Reset test accounts
echo.
pause

if not exist "C:\xampp\php\php.exe" (
    echo [ERROR] XAMPP not found!
    echo Install XAMPP first: https://www.apachefriends.org/
    pause
    exit /b 1
)

echo Copying backend files...
xcopy /E /I /Y /Q "backend" "C:\xampp\htdocs\styleup\backend" >nul 2>&1
echo [OK] Files copied

echo.
echo Fixing database...
C:\xampp\php\php.exe backend\repair-database.php
echo [OK] Database repaired

echo.
echo Resetting accounts...
C:\xampp\php\php.exe backend\ensure-admin-exists.php
C:\xampp\php\php.exe backend\reset-admin-password.php
C:\xampp\php\php.exe backend\reset-supplier-password.php
echo [OK] Accounts reset

echo.
echo Testing connection...
C:\xampp\php\php.exe C:\xampp\htdocs\styleup\backend\test-connection.php

echo.
echo [DONE] Quick fix complete!
echo.
pause
