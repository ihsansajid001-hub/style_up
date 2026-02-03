@echo off
echo ========================================
echo FIXING PAYMENT API ERROR
echo ========================================
echo.

echo Step 1: Checking PHP extensions...
php -m | findstr pdo_mysql

echo.
echo Step 2: Locating php.ini file...
php --ini

echo.
echo ========================================
echo MANUAL FIX REQUIRED:
echo ========================================
echo.
echo 1. Open the php.ini file shown above
echo 2. Find these lines:
echo    ;extension=pdo_mysql
echo    ;extension=mysqli
echo.
echo 3. Remove the semicolon (;) to enable them:
echo    extension=pdo_mysql
echo    extension=mysqli
echo.
echo 4. Save the file
echo 5. Restart Apache from XAMPP Control Panel
echo.
echo After restarting Apache, the payment API will work!
echo.
pause
