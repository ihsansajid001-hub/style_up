@echo off
echo ========================================
echo Adding Discount Column to Products Table
echo ========================================
echo.

REM Set MySQL path - adjust if needed
set MYSQL_PATH=C:\xampp\mysql\bin\mysql.exe

REM Database credentials
set DB_HOST=localhost
set DB_USER=root
set DB_PASS=
set DB_NAME=styleup_db

echo Running SQL update...
"%MYSQL_PATH%" -h %DB_HOST% -u %DB_USER% %DB_NAME% < backend\database\add-discount-column.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS! Discount column added
    echo ========================================
) else (
    echo.
    echo ========================================
    echo ERROR! Failed to add discount column
    echo ========================================
)

echo.
pause
