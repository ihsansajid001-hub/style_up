@echo off
echo ========================================
echo VERIFYING ALL 19 DATABASE TABLES
echo ========================================
echo.
echo Checking table structure and data...
echo.

php backend/verify-all-tables.php

echo.
echo ========================================
echo Verification complete!
echo ========================================
pause
