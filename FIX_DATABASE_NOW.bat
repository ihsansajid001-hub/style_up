@echo off
echo ========================================
echo StyleUp Database Fix
echo ========================================
echo.
echo This will:
echo - Add admin account (admin1@styleup.com / admin123)
echo - Add sample categories
echo - Add sample suppliers
echo - Add sample customers
echo - Add sample products
echo - Add sample orders
echo - Add product variants table
echo.
echo ========================================
pause

cd /d "%~dp0"

echo.
echo Running SQL script...
echo.

mysql -u root -p styleup_db < backend\database\fix-database-complete.sql

echo.
echo ========================================
echo Done! 
echo.
echo Admin Login:
echo Email: admin1@styleup.com
echo Password: admin123
echo.
echo Supplier Logins (all password: admin123):
echo - supplier1@styleup.com (TechStore Inc)
echo - supplier2@styleup.com (Fashion Hub)
echo - supplier3@styleup.com (Art Gallery)
echo.
echo Customer Logins (all password: admin123):
echo - customer1@test.com
echo - customer2@test.com
echo - customer3@test.com
echo.
echo ========================================
pause
