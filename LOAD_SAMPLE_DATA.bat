@echo off
echo ============================================
echo Style Up - Load Sample Data
echo ============================================
echo.
echo This script will load sample data into your database.
echo Make sure XAMPP MySQL is running!
echo.
pause

echo.
echo Loading sample data...
echo.

cd backend\database

mysql -u root -p style_up_db < sample-data.sql

if %errorlevel% equ 0 (
    echo.
    echo ============================================
    echo SUCCESS! Sample data loaded successfully!
    echo ============================================
    echo.
    echo Summary:
    echo - 3 Admin accounts
    echo - 6 Users (3 customers + 3 suppliers)
    echo - 12 Products (3 per category)
    echo - 6 Orders with items
    echo - Reviews, Wishlist, Cart items
    echo - And much more!
    echo.
    echo Default password for all accounts: password
    echo.
) else (
    echo.
    echo ============================================
    echo ERROR! Failed to load sample data.
    echo ============================================
    echo.
    echo Please check:
    echo 1. XAMPP MySQL is running
    echo 2. Database 'style_up_db' exists
    echo 3. You have the correct permissions
    echo.
)

pause
