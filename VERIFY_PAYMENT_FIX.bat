@echo off
echo ========================================
echo VERIFYING PAYMENT API FIX
echo ========================================
echo.

echo Checking if MySQL extensions are loaded...
php -m | findstr /C:"pdo_mysql" /C:"mysqli"

if errorlevel 1 (
    echo.
    echo [ERROR] MySQL extensions are NOT loaded!
    echo Please run: FIX_PAYMENT_NOW.bat
    echo.
) else (
    echo.
    echo [SUCCESS] MySQL extensions are loaded!
    echo.
    echo Testing database connection...
    php backend/test-connection.php
    echo.
    echo ========================================
    echo PAYMENT API SHOULD NOW WORK!
    echo ========================================
    echo.
    echo Try refreshing your checkout page.
    echo Payment methods should load without errors.
    echo.
)

pause
