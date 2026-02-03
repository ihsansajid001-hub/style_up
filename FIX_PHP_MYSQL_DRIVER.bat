@echo off
echo ========================================
echo   FIX PHP MYSQL DRIVER
echo ========================================
echo.

echo Step 1: Finding PHP configuration file...
php -r "echo php_ini_loaded_file();"
echo.
echo.

echo Step 2: Checking current PHP extensions...
php backend/check-php-extensions.php
echo.

echo ========================================
echo   MANUAL FIX REQUIRED
echo ========================================
echo.
echo Your PHP installation has PDO but NOT the MySQL driver!
echo.
echo TO FIX THIS:
echo.
echo 1. Open XAMPP Control Panel
echo 2. Click "Config" button next to Apache
echo 3. Select "PHP (php.ini)"
echo 4. Find these lines (around line 900-950):
echo    ;extension=pdo_mysql
echo    ;extension=mysqli
echo.
echo 5. Remove the semicolon (;) to enable them:
echo    extension=pdo_mysql
echo    extension=mysqli
echo.
echo 6. Save the file
echo 7. Stop Apache in XAMPP
echo 8. Start Apache again
echo 9. Run this batch file again to verify
echo.
echo ========================================
echo.
pause
