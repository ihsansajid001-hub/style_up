@echo off
echo ========================================
echo Restarting Apache Server
echo ========================================
echo.

echo Stopping Apache...
net stop Apache2.4 2>nul
if %errorlevel% neq 0 (
    echo Apache service not running or not found
    echo Trying to kill httpd.exe processes...
    taskkill /F /IM httpd.exe 2>nul
)

echo.
echo Waiting 3 seconds...
timeout /t 3 /nobreak >nul

echo.
echo Starting Apache...
net start Apache2.4 2>nul
if %errorlevel% neq 0 (
    echo.
    echo Could not start Apache service automatically.
    echo Please use XAMPP Control Panel to restart Apache.
    echo.
    echo After restarting, test at: http://localhost:5173
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Apache restarted successfully!
echo ========================================
echo.
echo CORS headers have been configured.
echo Test your application now at: http://localhost:5173
echo.
pause
