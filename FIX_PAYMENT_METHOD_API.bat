@echo off
echo ========================================
echo Fixing Payment Method API
echo ========================================
echo.

echo Step 1: Copying ALL fixed payment method API files to XAMPP...
xcopy /Y /I "backend\api\payment-method\*.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\"
if errorlevel 1 (
    echo Error: Failed to copy files. Make sure XAMPP is installed at C:\xampp
    pause
    exit /b 1
)
echo ✓ All files copied successfully
echo   - get-all.php (fixed)
echo   - save.php (fixed)
echo   - delete.php (fixed)
echo   - set-default.php (fixed)
echo.

echo Step 2: Checking PHP extensions...
echo Opening PHP info page to verify PDO MySQL is enabled...
start http://localhost/styleup/backend/check-php-extensions.php
echo.
echo Please check if "pdo_mysql" is listed in the extensions
echo If NOT, you need to enable it in php.ini
echo.

echo Step 3: Restarting Apache...
echo Stopping Apache...
net stop Apache2.4 2>nul
timeout /t 2 /nobreak >nul

echo Starting Apache...
net start Apache2.4 2>nul
if errorlevel 1 (
    echo.
    echo Could not restart Apache automatically.
    echo Please restart it manually from XAMPP Control Panel
    echo.
) else (
    echo ✓ Apache restarted successfully
)
echo.

echo ========================================
echo Fix Applied!
echo ========================================
echo.
echo Now try the checkout process again.
echo.
echo If you still see errors:
echo 1. Run TEST_PAYMENT_METHOD_API.bat to diagnose
echo 2. Check browser console for specific error messages
echo 3. Make sure you're logged in as a customer
echo.
pause
