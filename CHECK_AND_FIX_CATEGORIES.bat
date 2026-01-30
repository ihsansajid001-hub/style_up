@echo off
echo ========================================
echo Checking and Fixing Categories Table
echo ========================================
echo.

echo Opening browser to check categories table...
start http://localhost/styleup-api/check-categories-table.php

echo.
echo This will:
echo 1. Check if category table exists
echo 2. Create it if missing
echo 3. Add default categories
echo.
echo Check the browser window for results!
echo.
pause
