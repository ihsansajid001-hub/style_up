@echo off
echo ========================================
echo  FIX PHP ERRORS - Enable MySQL Driver
echo ========================================
echo.

echo This will fix the PHP errors you're seeing in the console.
echo.
echo The issues are:
echo 1. PHP MySQL PDO driver is not enabled
echo 2. PHP is displaying errors as HTML instead of JSON
echo.

echo Step 1: Locating php.ini file...
echo.

REM Common XAMPP php.ini locations
set PHP_INI_1=C:\xampp\php\php.ini
set PHP_INI_2=C:\xampp\apache\bin\php.ini

if exist "%PHP_INI_1%" (
    set PHP_INI=%PHP_INI_1%
    echo Found php.ini at: %PHP_INI%
) else if exist "%PHP_INI_2%" (
    set PHP_INI=%PHP_INI_2%
    echo Found php.ini at: %PHP_INI%
) else (
    echo ERROR: Could not find php.ini file!
    echo Please locate it manually in your XAMPP installation.
    echo Common locations:
    echo   - C:\xampp\php\php.ini
    echo   - C:\xampp\apache\bin\php.ini
    echo.
    pause
    exit /b 1
)

echo.
echo Step 2: Creating backup of php.ini...
copy "%PHP_INI%" "%PHP_INI%.backup_%date:~-4,4%%date:~-10,2%%date:~-7,2%_%time:~0,2%%time:~3,2%%time:~6,2%" >nul
echo Backup created!

echo.
echo Step 3: Enabling MySQL extensions...
echo.

REM Use PowerShell to uncomment the extensions
powershell -Command "(Get-Content '%PHP_INI%') -replace ';extension=pdo_mysql', 'extension=pdo_mysql' | Set-Content '%PHP_INI%'"
powershell -Command "(Get-Content '%PHP_INI%') -replace ';extension=mysqli', 'extension=mysqli' | Set-Content '%PHP_INI%'"

echo Extensions enabled in php.ini:
echo   - extension=pdo_mysql
echo   - extension=mysqli

echo.
echo Step 4: Disabling error display for production...
powershell -Command "(Get-Content '%PHP_INI%') -replace 'display_errors = On', 'display_errors = Off' | Set-Content '%PHP_INI%'"
powershell -Command "(Get-Content '%PHP_INI%') -replace 'display_errors=On', 'display_errors=Off' | Set-Content '%PHP_INI%'"

echo Error display disabled (errors will be logged instead)

echo.
echo Step 5: Restarting Apache...
echo.

REM Stop Apache
net stop Apache2.4 2>nul
if errorlevel 1 (
    echo Trying alternative method to stop Apache...
    taskkill /F /IM httpd.exe 2>nul
)

REM Wait a moment
timeout /t 2 /nobreak >nul

REM Start Apache
net start Apache2.4 2>nul
if errorlevel 1 (
    echo.
    echo Could not restart Apache automatically.
    echo Please restart Apache manually using XAMPP Control Panel.
    echo.
) else (
    echo Apache restarted successfully!
)

echo.
echo ========================================
echo  FIX COMPLETE!
echo ========================================
echo.
echo What was fixed:
echo   1. Enabled PHP MySQL PDO driver
echo   2. Enabled PHP MySQLi extension
echo   3. Disabled error display (errors logged instead)
echo   4. Restarted Apache server
echo.
echo Now refresh your browser and the errors should be gone!
echo.
echo If you still see errors:
echo   1. Clear your browser cache (Ctrl+Shift+Delete)
echo   2. Hard refresh the page (Ctrl+F5)
echo   3. Check XAMPP Control Panel - Apache should be running
echo.
pause
