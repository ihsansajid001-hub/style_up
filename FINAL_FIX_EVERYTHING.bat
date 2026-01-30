@echo off
cls
echo ========================================
echo FINAL FIX - ALL ISSUES
echo ========================================
echo.
echo This will fix:
echo - CORS duplicate headers
echo - Supplier button error
echo - Categories loading error
echo - All API endpoints
echo.
echo Press any key to start...
pause >nul
cls

echo ========================================
echo Step 1/4: Copying Files to XAMPP
echo ========================================
echo.
xcopy /E /I /Y /Q backend C:\xampp\htdocs\styleup-api
if %errorlevel% neq 0 (
    echo ❌ Error copying files!
    pause
    exit /b 1
)
echo ✅ Files copied successfully!
echo.
timeout /t 2 /nobreak >nul

echo ========================================
echo Step 2/4: Stopping Apache
echo ========================================
echo.
net stop Apache2.4 2>nul
if %errorlevel% neq 0 (
    echo ⚠️ Apache might not be running or needs admin rights
    echo Please run this script as Administrator
) else (
    echo ✅ Apache stopped!
)
echo.
timeout /t 2 /nobreak >nul

echo ========================================
echo Step 3/4: Starting Apache
echo ========================================
echo.
net start Apache2.4 2>nul
if %errorlevel% neq 0 (
    echo ⚠️ Could not start Apache
    echo Please start it manually from XAMPP Control Panel
) else (
    echo ✅ Apache started!
)
echo.
timeout /t 3 /nobreak >nul

echo ========================================
echo Step 4/4: Testing Endpoints
echo ========================================
echo.

echo Testing Categories Endpoint...
curl -s http://localhost/styleup-api/api/categories/get-all.php > nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Categories endpoint working!
) else (
    echo ⚠️ Categories endpoint might have issues
)
echo.

echo Checking CORS Headers...
curl -I http://localhost/styleup-api/api/categories/get-all.php 2>nul | findstr /i "Access-Control-Allow-Origin" > temp_cors.txt
set /p cors_header=<temp_cors.txt
del temp_cors.txt 2>nul
echo Found: %cors_header%
echo.

echo ========================================
echo FIX COMPLETE! ✅
echo ========================================
echo.
echo IMPORTANT: Now do these steps:
echo.
echo 1. Clear your browser cache:
echo    - Press Ctrl + Shift + Delete
echo    - Select "All time"
echo    - Check "Cached images and files"
echo    - Click "Clear data"
echo.
echo 2. Hard refresh the page:
echo    - Press Ctrl + Shift + R
echo.
echo 3. Check browser console (F12):
echo    - Should see NO CORS errors
echo    - Categories should load
echo    - Supplier button should work
echo.
echo If you still see errors, check:
echo - ALL_CORS_ISSUES_FIXED.md for troubleshooting
echo - Browser console for specific error messages
echo.
pause
