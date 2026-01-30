@echo off
cls
echo ========================================
echo STYLE UP - ERROR CHECKER
echo ========================================
echo.

set ERROR_COUNT=0

echo [1] Checking XAMPP Installation...
if exist "C:\xampp\php\php.exe" (
    echo    [✓] XAMPP PHP found
) else (
    echo    [✗] XAMPP not installed
    set /a ERROR_COUNT+=1
)

if exist "C:\xampp\mysql\bin\mysql.exe" (
    echo    [✓] XAMPP MySQL found
) else (
    echo    [✗] MySQL not found
    set /a ERROR_COUNT+=1
)
echo.

echo [2] Checking Services...
tasklist /FI "IMAGENAME eq httpd.exe" 2>NUL | find /I /N "httpd.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo    [✓] Apache is running
) else (
    echo    [✗] Apache not running
    set /a ERROR_COUNT+=1
)

tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo    [✓] MySQL is running
) else (
    echo    [✗] MySQL not running
    set /a ERROR_COUNT+=1
)
echo.

echo [3] Checking Backend Files...
if exist "C:\xampp\htdocs\styleup\backend" (
    echo    [✓] Backend in XAMPP
) else (
    echo    [✗] Backend not in XAMPP
    set /a ERROR_COUNT+=1
)

if exist "backend\.env" (
    echo    [✓] Backend .env exists
) else (
    echo    [✗] Backend .env missing
    set /a ERROR_COUNT+=1
)
echo.

echo [4] Checking Frontend Files...
if exist "frontend\.env" (
    echo    [✓] Frontend .env exists
) else (
    echo    [✗] Frontend .env missing
    set /a ERROR_COUNT+=1
)

if exist "frontend\node_modules" (
    echo    [✓] Node modules installed
) else (
    echo    [✗] Node modules not installed
    set /a ERROR_COUNT+=1
)
echo.

echo [5] Testing Database Connection...
if exist "C:\xampp\php\php.exe" (
    C:\xampp\php\php.exe backend\test-connection.php 2>nul
    if %ERRORLEVEL% EQU 0 (
        echo    [✓] Database connected
    ) else (
        echo    [✗] Database connection failed
        set /a ERROR_COUNT+=1
    )
) else (
    echo    [✗] Cannot test - PHP not found
    set /a ERROR_COUNT+=1
)
echo.

echo [6] Checking Database Tables...
if exist "C:\xampp\php\php.exe" (
    C:\xampp\php\php.exe backend\check-tables.php 2>nul
    if %ERRORLEVEL% EQU 0 (
        echo    [✓] Database tables exist
    ) else (
        echo    [✗] Database tables missing
        set /a ERROR_COUNT+=1
    )
) else (
    echo    [✗] Cannot test - PHP not found
)
echo.

echo [7] Testing API Endpoint...
curl -s -o nul -w "%%{http_code}" http://localhost/styleup/backend/api/test-cors.php > temp_status.txt 2>nul
set /p HTTP_STATUS=<temp_status.txt
del temp_status.txt 2>nul

if "%HTTP_STATUS%"=="200" (
    echo    [✓] API responding (HTTP 200)
) else (
    if "%HTTP_STATUS%"=="" (
        echo    [✗] API not accessible
    ) else (
        echo    [✗] API error (HTTP %HTTP_STATUS%)
    )
    set /a ERROR_COUNT+=1
)
echo.

echo ========================================
echo SUMMARY
echo ========================================
if %ERROR_COUNT% EQU 0 (
    echo [✓] NO ERRORS FOUND!
    echo Your system is ready to use.
) else (
    echo [✗] FOUND %ERROR_COUNT% ERROR(S)
    echo.
    echo QUICK FIXES:
    echo.
    if not exist "C:\xampp\php\php.exe" (
        echo • Install XAMPP from: https://www.apachefriends.org/
    )
    
    tasklist /FI "IMAGENAME eq httpd.exe" 2>NUL | find /I /N "httpd.exe">NUL
    if not "%ERRORLEVEL%"=="0" (
        echo • Start Apache from XAMPP Control Panel
    )
    
    tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
    if not "%ERRORLEVEL%"=="0" (
        echo • Start MySQL from XAMPP Control Panel
    )
    
    if not exist "C:\xampp\htdocs\styleup\backend" (
        echo • Run: AUTO_SETUP_EVERYTHING.bat
    )
    
    if not exist "frontend\node_modules" (
        echo • Run: cd frontend ^&^& npm install
    )
)
echo.
pause
