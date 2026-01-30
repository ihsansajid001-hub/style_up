@echo off
echo ========================================
echo Creating Customers and Orders
echo ========================================
echo.
echo This will create:
echo - 3 Suppliers with products
echo - 3 Customers
echo - 3 Orders (Cancelled, Completed, Pending)
echo.
pause

REM Run the PHP script
php backend/create-customers-and-orders.php

echo.
echo ========================================
echo Done!
echo ========================================
echo.
echo You can now:
echo 1. Login as customers to view their orders
echo 2. Login as suppliers to manage their orders
echo 3. Login as admin to see all orders
echo.
pause
