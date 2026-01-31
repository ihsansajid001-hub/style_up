@echo off
echo ========================================
echo FIXING WISHLIST TABLE
echo ========================================
echo.
echo This will create/fix the wishlist table in your database
echo.

cd /d "%~dp0"

echo Running SQL script...
echo.

C:\xampp\mysql\bin\mysql.exe -u root style_up_db < check-and-fix-wishlist.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS! Wishlist table is ready!
    echo ========================================
    echo.
    echo The wishlist table has been created with:
    echo - Connection to users table ^(1 user -^> many wishlist items^)
    echo - Connection to products table
    echo - Unique constraint ^(user can't add same product twice^)
    echo.
    echo You can now:
    echo 1. Login as a customer
    echo 2. Click heart icon on any product
    echo 3. Go to Profile -^> My Wishlist
    echo.
) else (
    echo.
    echo ========================================
    echo ERROR: Failed to create wishlist table
    echo ========================================
    echo.
    echo Please check:
    echo 1. XAMPP MySQL is running
    echo 2. Database 'style_up_db' exists
    echo 3. You have proper permissions
    echo.
)

pause
