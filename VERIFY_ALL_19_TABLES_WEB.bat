@echo off
echo ========================================
echo VERIFYING ALL 19 DATABASE TABLES
echo ========================================
echo.
echo Opening verification report in browser...
echo.
echo This will show you:
echo - All 19 tables status
echo - Row counts for each table
echo - Column structure
echo - Sample data from each table
echo.

start http://localhost/styleup-api/verify-all-tables-report.php

echo.
echo ========================================
echo Report opened in your browser!
echo ========================================
echo.
echo If the page doesn't load, make sure:
echo 1. XAMPP Apache is running
echo 2. MySQL is running
echo 3. Database is properly configured
echo.
pause
