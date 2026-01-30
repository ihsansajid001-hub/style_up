@echo off
echo ========================================
echo QUICK FIX: 404 and CORS Errors
echo ========================================
echo.

REM Step 1: Copy backend to XAMPP
echo [1/4] Copying backend to XAMPP...
xcopy /E /I /Y "backend" "C:\xampp\htdocs\styleup\backend" >nul 2>&1
echo Done!
echo.

REM Step 2: Verify the file exists
echo [2/4] Verifying files...
if exist "C:\xampp\htdocs\styleup\backend\api\categories\get-all.php" (
    echo [OK] Categories endpoint exists
) else (
    echo [ERROR] File still missing!
    pause
    exit /b 1
)
echo.

REM Step 3: Restart Apache
echo [3/4] Restarting Apache...
net stop Apache2.4 >nul 2>&1
timeout /t 2 /nobreak >nul
net start Apache2.4 >nul 2>&1
echo Done!
echo.

REM Step 4: Test the endpoint
echo [4/4] Testing endpoint...
echo.
curl -s http://localhost/styleup/backend/api/categories/get-all.php
echo.
echo.

echo ========================================
echo FIX COMPLETE!
echo ========================================
echo.
echo Now:
echo 1. Refresh your browser (Ctrl+Shift+R)
echo 2. Check the console - errors should be gone
echo.
pause
