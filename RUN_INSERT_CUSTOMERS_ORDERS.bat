@echo off
echo ========================================
echo Inserting Customers and Orders Data
echo ========================================
echo.
echo This will INSERT into your database:
echo - 3 Suppliers with products
echo - 3 Customers
echo - 3 Orders (Cancelled, Completed, Pending)
echo.
echo Press any key to continue...
pause > nul

echo.
echo Running SQL script...
echo.

C:\xampp\mysql\bin\mysql.exe -u root styleup_db < backend\database\insert-customers-orders-data.sql

echo.
echo ========================================
echo Done! Data has been inserted.
echo ========================================
echo.
echo LOGIN CREDENTIALS:
echo.
echo CUSTOMERS (password: customer123)
echo   customer1@example.com - John Doe (CANCELLED order)
echo   customer2@example.com - Jane Smith (COMPLETED order)
echo   customer3@example.com - Mike Johnson (PENDING order)
echo.
echo SUPPLIERS (password: supplier123)
echo   supplier1@styleup.com - Fashion House Co.
echo   supplier2@styleup.com - Elegant Designs Ltd.
echo   supplier3@styleup.com - Style Masters Inc.
echo.
pause
