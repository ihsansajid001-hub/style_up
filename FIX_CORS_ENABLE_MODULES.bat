@echo off
echo ========================================
echo CORS FIX - Enable Apache Modules
echo ========================================
echo.

echo Step 1: Checking Apache configuration...
echo.

REM Path to XAMPP Apache config
set APACHE_CONF=C:\xampp\apache\conf\httpd.conf

echo Step 2: Enabling mod_headers and mod_rewrite...
echo.
echo Please manually check that these lines are UNCOMMENTED in:
echo %APACHE_CONF%
echo.
echo Required modules:
echo   LoadModule headers_module modules/mod_headers.so
echo   LoadModule rewrite_module modules/mod_rewrite.so
echo.

pause

echo.
echo Step 3: Restarting Apache...
echo.

REM Stop Apache
net stop Apache2.4 2>nul
if %errorlevel% neq 0 (
    echo Apache service not found, trying XAMPP control...
    taskkill /F /IM httpd.exe 2>nul
)

REM Wait a moment
timeout /t 2 /nobreak >nul

REM Start Apache
net start Apache2.4 2>nul
if %errorlevel% neq 0 (
    echo Could not start Apache service, please use XAMPP Control Panel
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Apache restarted successfully!
echo ========================================
echo.
echo Now test your application at:
echo http://localhost:5173
echo.
pause
