@echo off
echo ========================================
echo FIXING CORS AND 404 ERRORS
echo ========================================
echo.

echo Step 1: Checking if backend exists in XAMPP...
if exist "C:\xampp\htdocs\styleup\backend\api\categories\get-all.php" (
    echo [OK] Backend files found in XAMPP
) else (
    echo [ERROR] Backend NOT found in XAMPP
    echo Copying backend to XAMPP...
    xcopy /E /I /Y "backend" "C:\xampp\htdocs\styleup\backend"
    echo [DONE] Backend copied
)
echo.

echo Step 2: Checking Apache modules...
echo Please ensure these modules are enabled in httpd.conf:
echo - mod_headers
echo - mod_rewrite
echo.

echo Step 3: Testing backend endpoint...
curl -I http://localhost/styleup/backend/api/categories/get-all.php
echo.

echo Step 4: Restarting Apache...
net stop Apache2.4
timeout /t 2 /nobreak >nul
net start Apache2.4
echo.

echo ========================================
echo DONE! Now test your frontend
echo ========================================
pause
