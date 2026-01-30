@echo off
echo ========================================
echo Loading Customers and Orders into Database
echo ========================================
echo.
echo This will create:
echo - 3 Suppliers (Fashion House, Elegant Designs, Style Masters)
echo - 3 Products (one from each supplier)
echo - 3 Customers (John, Jane, Mike)
echo - 3 Orders:
echo   * Customer 1: CANCELLED order from Supplier 1
echo   * Customer 2: COMPLETED order from Supplier 2
echo   * Customer 3: PENDING order from Supplier 3
echo.
echo All passwords: customer123 or supplier123
echo.
pause

REM Import SQL file into MySQL
mysql -u root -p styleup_db < backend/database/create-customers-orders.sql

echo.
echo ========================================
echo Done!
echo ========================================
echo.
echo LOGIN CREDENTIALS:
echo.
echo CUSTOMERS:
echo   customer1@example.com / customer123 (Cancelled Order)
echo   customer2@example.com / customer123 (Completed Order)
echo   customer3@example.com / customer123 (Pending Order)
echo.
echo SUPPLIERS:
echo   supplier1@styleup.com / supplier123 (Fashion House Co.)
echo   supplier2@styleup.com / supplier123 (Elegant Designs Ltd.)
echo   supplier3@styleup.com / supplier123 (Style Masters Inc.)
echo.
pause
