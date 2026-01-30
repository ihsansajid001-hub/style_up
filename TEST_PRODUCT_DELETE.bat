@echo off
color 0E
echo ================================================
echo TESTING PRODUCT DELETE WITH REASON
echo ================================================
echo.
echo This script will test:
echo 1. Product deletion functionality
echo 2. Notification creation for supplier
echo 3. Database transaction handling
echo 4. Show you how to test in UI
echo.
echo Make sure MySQL is running!
echo.
pause

echo.
echo Running product delete test...
echo.

cd backend
php test-product-delete.php
cd ..

echo.
echo ================================================
echo Test completed!
echo ================================================
echo.
echo Next steps:
echo 1. Start frontend: cd frontend ^&^& npm run dev
echo 2. Login as admin: http://localhost:5173/admin
echo 3. Go to Product Management
echo 4. Click delete icon on a product
echo 5. Enter deletion reason in modal
echo 6. Verify supplier gets notification
echo.
pause
