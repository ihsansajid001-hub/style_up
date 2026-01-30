@echo off
echo ========================================
echo StyleUp - Load Realistic Sample Data
echo ========================================
echo.
echo This will add:
echo - 1 Admin account
echo - 3 Suppliers (active users)
echo - 5 Categories
echo - 12 Products (8 approved, 2 pending, 2 rejected)
echo - 3 Customer accounts
echo - 3 Sample orders
echo.
echo ========================================
pause

cd /d "%~dp0"

echo.
echo Running SQL script...
echo.

mysql -u root -p styleup_db < backend\database\realistic-sample-data.sql

echo.
echo ========================================
echo Done! 
echo.
echo === LOGIN CREDENTIALS ===
echo.
echo ADMIN:
echo   Email: admin1@styleup.com
echo   Password: admin123
echo   URL: http://localhost:5173/admin
echo.
echo SUPPLIERS (all password: admin123):
echo   1. techstore@styleup.com (TechStore Inc)
echo   2. fashionhub@styleup.com (Fashion Hub)
echo   3. artgallery@styleup.com (Art Gallery)
echo.
echo CUSTOMERS (all password: admin123):
echo   1. alice@customer.com
echo   2. bob@customer.com
echo   3. carol@customer.com
echo.
echo === WHAT TO TEST ===
echo.
echo 1. Login as ADMIN:
echo    - See 2 pending products
echo    - Approve/reject products
echo    - View all orders
echo.
echo 2. Login as SUPPLIER:
echo    - See your products
echo    - Manage orders
echo    - Accept/ship orders
echo.
echo 3. Browse as CUSTOMER:
echo    - See 8 approved products
echo    - Add to cart
echo    - Place order
echo.
echo ========================================
pause
