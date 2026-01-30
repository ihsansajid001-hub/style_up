@echo off
echo ========================================
echo COMPLETE CORS FIX
echo ========================================
echo.

echo Step 1: Copying backend to XAMPP...
xcopy /E /I /Y "backend" "C:\xampp\htdocs\styleup-api"
if %errorlevel% neq 0 (
    echo [ERROR] Failed to copy backend folder
    echo Make sure XAMPP is installed at C:\xampp
    pause
    exit /b 1
)
echo [OK] Backend copied

echo.
echo Step 2: Restarting Apache...
net stop Apache2.4 2>nul
timeout /t 2 /nobreak >nul
net start Apache2.4
if %errorlevel% neq 0 (
    echo [ERROR] Failed to start Apache
    echo Please start Apache manually from XAMPP Control Panel
    pause
    exit /b 1
)
echo [OK] Apache restarted

echo.
echo Step 3: Testing CORS...
timeout /t 2 /nobreak >nul
start http://localhost/styleup-api/test-cors.html

echo.
echo ========================================
echo CORS FIX COMPLETE!
echo ========================================
echo.
echo A test page should open in your browser.
echo.
echo If you see "CORS is working!":
echo   1. Go to your frontend at http://localhost:5173
echo   2. Hard refresh (Ctrl+Shift+R)
echo   3. Try accessing categories again
echo.
echo If you still see CORS errors:
echo   1. Check Apache error log: C:\xampp\apache\logs\error.log
echo   2. Verify mod_headers is enabled in httpd.conf
echo   3. Check AllowOverride is set to All in httpd.conf
echo.
pause
