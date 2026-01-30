@echo off
echo ========================================
echo Testing Category System
echo ========================================
echo.

echo Step 1: Checking if categories exist in database...
echo.
curl -s "http://localhost/styleup-api/backend/check-categories.php"
echo.
echo.

echo Step 2: Testing public categories endpoint...
echo.
curl -s "http://localhost/styleup-api/api/categories/get-all.php"
echo.
echo.

echo ========================================
echo Test Complete!
echo ========================================
echo.
echo If you see categories above, the system is working!
echo If not, you may need to add categories to your database.
echo.
pause
