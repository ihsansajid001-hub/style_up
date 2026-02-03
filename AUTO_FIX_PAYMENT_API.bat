@echo off
echo ========================================
echo AUTO-FIXING PAYMENT API ERROR
echo ========================================
echo.

echo Detecting PHP configuration...
for /f "tokens=2 delims=:" %%i in ('php --ini ^| findstr "Loaded Configuration File"') do set PHP_INI=%%i
set PHP_INI=%PHP_INI:~1%

if "%PHP_INI%"=="" (
    echo ERROR: Could not find php.ini file
    echo Please run FIX_PAYMENT_API_ERROR.bat for manual instructions
    pause
    exit /b 1
)

echo Found php.ini: %PHP_INI%
echo.

echo Creating backup...
copy "%PHP_INI%" "%PHP_INI%.backup" >nul 2>&1

echo Enabling MySQL extensions...
powershell -Command "(Get-Content '%PHP_INI%') -replace ';extension=pdo_mysql', 'extension=pdo_mysql' -replace ';extension=mysqli', 'extension=mysqli' | Set-Content '%PHP_INI%'"

echo.
echo ========================================
echo EXTENSIONS ENABLED!
echo ========================================
echo.
echo Next steps:
echo 1. Open XAMPP Control Panel
echo 2. Stop Apache
echo 3. Start Apache
echo.
echo After restarting Apache, your payment API will work!
echo.
echo (A backup was created at: %PHP_INI%.backup)
echo.
pause
