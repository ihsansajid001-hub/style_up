@echo off
echo ========================================
echo Style Up - Database Installation
echo ========================================
echo.

REM Check if XAMPP is running
echo Checking XAMPP status...
tasklist /FI "IMAGENAME eq httpd.exe" 2>NUL | find /I /N "httpd.exe">NUL
if "%ERRORLEVEL%"=="1" (
    echo [ERROR] Apache is not running!
    echo Please start XAMPP Control Panel and start Apache + MySQL
    pause
    exit /b 1
)

tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
if "%ERRORLEVEL%"=="1" (
    echo [ERROR] MySQL is not running!
    echo Please start XAMPP Control Panel and start MySQL
    pause
    exit /b 1
)

echo [OK] XAMPP services are running
echo.

REM Set XAMPP path (adjust if your XAMPP is installed elsewhere)
set XAMPP_PATH=C:\xampp
set HTDOCS_PATH=%XAMPP_PATH%\htdocs
set PROJECT_NAME=styleup-api

echo Copying backend files to XAMPP...
echo Target: %HTDOCS_PATH%\%PROJECT_NAME%
echo.

REM Create project directory if it doesn't exist
if not exist "%HTDOCS_PATH%\%PROJECT_NAME%" (
    mkdir "%HTDOCS_PATH%\%PROJECT_NAME%"
    echo Created directory: %PROJECT_NAME%
)

REM Copy all backend files
echo Copying files...
xcopy /E /I /Y "backend\*" "%HTDOCS_PATH%\%PROJECT_NAME%\"

if %ERRORLEVEL% EQU 0 (
    echo [OK] Files copied successfully
) else (
    echo [ERROR] Failed to copy files
    pause
    exit /b 1
)

echo.
echo ========================================
echo Running Database Installation
echo ========================================
echo.

REM Run the PHP installation script
cd /d "%HTDOCS_PATH%\%PROJECT_NAME%"
php install-database.php

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Installation Successful!
    echo ========================================
    echo.
    echo Your API is now available at:
    echo http://localhost/%PROJECT_NAME%
    echo.
    echo Database: style_up_db
    echo.
    echo Default Admin Login:
    echo Email: admin@styleup.com
    echo Password: password
    echo.
) else (
    echo.
    echo [ERROR] Database installation failed!
    echo Please check the error messages above.
    echo.
)

echo.
echo Press any key to exit...
pause >nul
