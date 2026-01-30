@echo off
echo ========================================
echo Discount Feature Setup and Test
echo ========================================
echo.

cd backend

echo Step 1: Adding discount column to database...
echo ----------------------------------------
php add-discount-column.php
echo.

echo Step 2: Testing discount feature...
echo ----------------------------------------
php test-discount-feature.php
echo.

cd ..

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo You can now:
echo 1. Login as supplier (supplier@styleup.com / supplier123)
echo 2. Add products with discounts
echo 3. Select from active categories only
echo.
pause
