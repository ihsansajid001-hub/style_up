@echo off
echo ========================================
echo AUTO FIX PHP MySQL Driver
echo ========================================
echo.

REM Check if php.ini exists
if not exist "C:\xampp\php\php.ini" (
    echo ERROR: XAMPP php.ini not found at C:\xampp\php\php.ini
    echo Please make sure XAMPP is installed correctly.
    pause
    exit /b 1
)

echo Creating backup of php.ini...
copy "C:\xampp\php\php.ini" "C:\xampp\php\php.ini.backup_%date:~-4,4%%date:~-10,2%%date:~-7,2%_%time:~0,2%%time:~3,2%%time:~6,2%" >nul
echo Backup created!
echo.

echo Enabling MySQL extensions in php.ini...
powershell -Command "(Get-Content 'C:\xampp\php\php.ini') -replace ';extension=pdo_mysql', 'extension=pdo_mysql' | Set-Content 'C:\xampp\php\php.ini'"
powershell -Command "(Get-Content 'C:\xampp\php\php.ini') -replace ';extension=mysqli', 'extension=mysqli' | Set-Content 'C:\xampp\php\php.ini'"
echo Extensions enabled!
echo.

echo ========================================
echo IMPORTANT: Restart Apache Now!
echo ========================================
echo.
echo 1. Open XAMPP Control Panel
echo 2. Click "Stop" on Apache
echo 3. Wait 2 seconds
echo 4. Click "Start" on Apache
echo.
echo After restarting Apache, press any key to test...
pause

echo.
echo Testing MySQL connection...
C:\xampp\php\php.exe stup\backend\test-supplier-registration.php
echo.

echo.
echo If you see "Registration successful" above, the fix worked!
echo Now try registering a supplier again in your browser.
echo.
pause
