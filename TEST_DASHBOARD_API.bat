@echo off
echo ========================================
echo Testing Admin Dashboard API
echo ========================================
echo.

echo Opening dashboard stats test in browser...
start http://localhost/styleup-api/backend/test-dashboard-stats.php

echo.
echo ========================================
echo Instructions:
echo ========================================
echo 1. Check the browser window that just opened
echo 2. Verify that real data is showing:
echo    - Total Customers (should show 7)
echo    - Total Suppliers (should show 2)
echo    - Total Products
echo    - Recent Customers list
echo 3. If you see errors, check:
echo    - Apache is running
echo    - MySQL is running
echo    - Database has data
echo.
echo Press any key to continue...
pause > nul
