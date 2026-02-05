@echo off
echo ========================================
echo UPDATING NOTIFICATIONS TABLE
echo ========================================
echo.

cd /d "%~dp0"

echo Running SQL update...
mysql -u root styleup_db < update-notifications-table.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS! Notifications table updated
    echo ========================================
) else (
    echo.
    echo ========================================
    echo ERROR! Failed to update table
    echo ========================================
)

echo.
pause
