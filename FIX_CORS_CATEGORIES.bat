@echo off
echo ========================================
echo   Fixing CORS for Categories Endpoint
echo ========================================
echo.

echo Step 1: Checking Apache configuration...
echo.

REM Check if httpd.conf has headers module enabled
findstr /C:"LoadModule headers_module" C:\xampp\apache\conf\httpd.conf >nul
if errorlevel 1 (
    echo WARNING: headers_module might not be enabled!
    echo Please enable it in httpd.conf
) else (
    echo ✓ headers_module is configured
)

echo.
echo Step 2: Restarting Apache...
echo.

net stop Apache2.4 2>nul
if errorlevel 1 (
    taskkill /F /IM httpd.exe 2>nul
)

timeout /t 2 /nobreak >nul

net start Apache2.4 2>nul
if errorlevel 1 (
    start "" "C:\xampp\apache_start.bat"
)

echo.
echo Step 3: Testing CORS...
echo.
echo Opening test page in browser...
start http://localhost/styleup-api/test-categories-cors.php

echo.
echo ========================================
echo   Fix Applied!
echo ========================================
echo.
echo What was fixed:
echo 1. Added .htaccess to categories folder
echo 2. Updated get-all.php CORS headers
echo 3. Restarted Apache
echo.
echo Now test in your admin dashboard:
echo http://localhost:5173
echo.
echo If still not working, check:
echo 1. Apache error logs
echo 2. Browser console
echo 3. Network tab in DevTools
echo.
pause
