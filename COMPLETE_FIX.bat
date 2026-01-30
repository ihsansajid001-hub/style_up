@echo off
echo ========================================
echo COMPLETE FIX - Setting Up Everything
echo ========================================
echo.

REM Step 1: Create directory and copy backend
echo [1/5] Creating styleup directory and copying backend...
if not exist "C:\xampp\htdocs\styleup" mkdir "C:\xampp\htdocs\styleup"
xcopy /E /I /Y "backend" "C:\xampp\htdocs\styleup\backend" >nul 2>&1
if %errorlevel% equ 0 (
    echo Backend copied successfully!
) else (
    echo ERROR: Failed to copy backend files
    pause
    exit /b 1
)
echo.

REM Step 2: Check database connection
echo [2/5] Testing database connection...
C:\xampp\php\php.exe backend\test-connection.php
echo.

REM Step 3: Setup database tables
echo [3/5] Setting up database tables...
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS style_up_db;"
C:\xampp\mysql\bin\mysql.exe -u root style_up_db < backend\database\complete-schema.sql
echo Database tables created!
echo.

REM Step 4: Restart Apache
echo [4/5] Restarting Apache...
net stop Apache2.4 2>nul
timeout /t 2 /nobreak >nul
net start Apache2.4
if %errorlevel% equ 0 (
    echo Apache restarted successfully!
) else (
    echo WARNING: Could not restart Apache automatically
    echo Please restart it manually from XAMPP Control Panel
)
echo.

REM Step 5: Test the endpoint
echo [5/5] Testing categories endpoint...
echo.
C:\xampp\php\php.exe -r "echo file_get_contents('http://localhost/styleup/backend/api/categories/get-all.php');"
echo.
echo.

echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo Backend is at: C:\xampp\htdocs\styleup\backend
echo API URL: http://localhost/styleup/backend/api
echo.
echo Now refresh your browser at: http://localhost:5173
echo ========================================
pause
