@echo off
echo ========================================
echo   Restarting Apache to Fix CORS
echo ========================================
echo.

echo Stopping Apache...
net stop Apache2.4 2>nul
if errorlevel 1 (
    echo Apache service not found, trying XAMPP...
    taskkill /F /IM httpd.exe 2>nul
)

timeout /t 2 /nobreak >nul

echo Starting Apache...
net start Apache2.4 2>nul
if errorlevel 1 (
    echo Starting via XAMPP...
    start "" "C:\xampp\apache_start.bat"
)

echo.
echo ========================================
echo   Apache Restarted!
echo ========================================
echo.
echo Now test the categories endpoint:
echo http://localhost:5173 (Admin Dashboard)
echo.
pause
