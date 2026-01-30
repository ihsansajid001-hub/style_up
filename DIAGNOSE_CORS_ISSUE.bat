@echo off
echo ========================================
echo CORS ISSUE DIAGNOSTIC
echo ========================================
echo.

echo Checking Apache status...
sc query Apache2.4 | find "RUNNING" >nul
if %errorlevel% equ 0 (
    echo [OK] Apache is running
) else (
    echo [ERROR] Apache is NOT running!
    echo Please start Apache from XAMPP Control Panel
    pause
    exit /b 1
)

echo.
echo Checking if backend folder exists in XAMPP...
if exist "C:\xampp\htdocs\styleup-api" (
    echo [OK] Backend folder exists at C:\xampp\htdocs\styleup-api
) else (
    echo [ERROR] Backend folder NOT found at C:\xampp\htdocs\styleup-api
    echo.
    echo You need to copy the backend folder to XAMPP:
    echo Run: COPY_BACKEND_TO_XAMPP.bat
    pause
    exit /b 1
)

echo.
echo Checking .htaccess file...
if exist "C:\xampp\htdocs\styleup-api\.htaccess" (
    echo [OK] .htaccess file exists
) else (
    echo [WARNING] .htaccess file NOT found
)

echo.
echo Testing CORS endpoint...
echo Opening test URL...
start http://localhost/styleup-api/test-cors-simple.php

echo.
echo ========================================
echo NEXT STEPS:
echo ========================================
echo.
echo 1. Check if the test page shows "CORS is working!"
echo 2. If YES: Run FIX_CORS_RESTART_APACHE.bat
echo 3. If NO: Check Apache error logs at C:\xampp\apache\logs\error.log
echo.
echo Common issues:
echo - mod_headers not enabled in Apache
echo - .htaccess not being read (check httpd.conf AllowOverride)
echo - Backend not copied to XAMPP htdocs
echo.
pause
