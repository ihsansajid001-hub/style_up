@echo off
echo ========================================
echo TESTING CATEGORY SYSTEM
echo ========================================
echo.

echo Test 1: Checking if categories endpoint works...
echo.
curl -s http://localhost/styleup-api/api/categories/get-all.php
echo.
echo.

echo ========================================
echo Test 2: Checking categories in database...
echo.
echo Opening phpMyAdmin...
echo Navigate to: style_up_db -^> category table
echo.
start http://localhost/phpmyadmin/index.php?route=/sql&db=style_up_db&table=category
echo.

echo ========================================
echo MANUAL TESTING STEPS
echo ========================================
echo.
echo 1. LOGIN AS ADMIN:
echo    - Email: admin@styleup.com
echo    - Password: admin123
echo    - Go to Category Management
echo    - Add a test category: "Test Category"
echo.
echo 2. LOGIN AS SUPPLIER:
echo    - Email: supplier@styleup.com
echo    - Password: supplier123
echo    - Click "Add Product"
echo    - Check Category dropdown
echo    - You should see "Test Category"!
echo.
echo 3. VERIFY:
echo    - The category you see in supplier dropdown
echo    - Should match what admin created
echo    - This proves it's loading from database!
echo.
pause
