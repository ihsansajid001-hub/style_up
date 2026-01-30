@echo off
echo ========================================
echo STYLE UP SYSTEM DIAGNOSTICS
echo ========================================
echo.

echo [1/8] Checking XAMPP Installation...
if exist "C:\xampp\php\php.exe" (
    echo [OK] XAMPP PHP found
) else (
    echo [ERROR] XAMPP PHP not found at C:\xampp\php\php.exe
    echo Please install XAMPP or update the path
)
echo.

echo [2/8] Checking Apache Status...
tasklist /FI "IMAGENAME eq httpd.exe" 2>NUL | find /I /N "httpd.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] Apache is running
) else (
    echo [WARNING] Apache is not running
    echo Start it from XAMPP Control Panel
)
echo.

echo [3/8] Checking MySQL Status...
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] MySQL is running
) else (
    echo [WARNING] MySQL is not running
    echo Start it from XAMPP Control Panel
)
echo.

echo [4/8] Checking Backend Files...
if exist "C:\xampp\htdocs\styleup\backend" (
    echo [OK] Backend folder exists in XAMPP
) else (
    echo [ERROR] Backend not found in C:\xampp\htdocs\styleup\backend
    echo Run COPY_BACKEND_TO_XAMPP.bat to copy files
)
echo.

echo [5/8] Testing Database Connection...
if exist "C:\xampp\php\php.exe" (
    C:\xampp\php\php.exe backend\test-connection.php
) else (
    echo [SKIP] Cannot test - PHP not found
)
echo.

echo [6/8] Checking Database Tables...
if exist "C:\xampp\php\php.exe" (
    C:\xampp\php\php.exe backend\check-tables.php
) else (
    echo [SKIP] Cannot test - PHP not found
)
echo.

echo [7/8] Testing API Endpoints...
if exist "C:\xampp\php\php.exe" (
    echo Testing: http://localhost/styleup/backend/api/test-cors.php
    curl -s http://localhost/styleup/backend/api/test-cors.php
) else (
    echo [SKIP] Cannot test - PHP not found
)
echo.

echo [8/8] Checking Frontend Configuration...
if exist "frontend\.env" (
    echo [OK] Frontend .env exists
    findstr "VITE_API_URL" frontend\.env
) else (
    echo [ERROR] Frontend .env not found
)
echo.

echo ========================================
echo DIAGNOSTIC COMPLETE
echo ========================================
echo.
echo NEXT STEPS:
echo 1. If XAMPP not found: Install XAMPP
echo 2. If Apache/MySQL not running: Start from XAMPP Control Panel
echo 3. If backend not in XAMPP: Run COPY_BACKEND_TO_XAMPP.bat
echo 4. If database errors: Run INSTALL_DATABASE.bat
echo.
pause
