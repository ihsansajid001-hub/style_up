@echo off
echo ========================================
echo   ADD SAMPLE PRODUCTS FOR SUPPLIERS
echo ========================================
echo.
echo This will add realistic products to the database
echo that suppliers can edit, update, and delete.
echo.
echo Products will include:
echo - 25 APPROVED products (ready to edit/delete)
echo - 5 PENDING products (waiting for approval)
echo - 2 REJECTED products (for testing)
echo.
echo Categories:
echo - Fashion (5 products)
echo - Accessories (5 products)
echo - Home Decor (5 products)
echo - Art (5 products)
echo - Furniture (5 products)
echo.
pause
echo.
echo Running SQL script...
echo.

cd /d C:\xampp\mysql\bin

mysql -u root -p style_up_db < "%~dp0add-supplier-products.sql"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   SUCCESS!
    echo ========================================
    echo.
    echo Products have been added to the database!
    echo.
    echo You can now:
    echo 1. Login as supplier: supplier@styleup.com / supplier123
    echo 2. Go to Products tab
    echo 3. See all your products
    echo 4. Edit, update, or delete any product
    echo.
    echo Product Status:
    echo - APPROVED: Visible in shop, can edit/delete
    echo - PENDING: Waiting for admin approval
    echo - REJECTED: Can view and resubmit
    echo.
) else (
    echo.
    echo ========================================
    echo   ERROR!
    echo ========================================
    echo.
    echo Failed to add products.
    echo.
    echo Possible issues:
    echo 1. MySQL is not running
    echo 2. Database 'style_up_db' doesn't exist
    echo 3. Wrong MySQL password
    echo.
    echo Please check and try again.
    echo.
)

pause
