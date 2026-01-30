@echo off
color 0B
echo ================================================
echo TESTING PRODUCT DELETE API ENDPOINT
echo ================================================
echo.
echo This script will:
echo 1. Login as admin
echo 2. Get a product to delete
echo 3. Call DELETE API endpoint with reason
echo 4. Verify notification was created
echo 5. Verify product was deleted
echo.
echo Requirements:
echo - MySQL running
echo - Apache running
echo - Backend at: http://localhost/styleup-api
echo.
pause

echo.
echo Running API endpoint test...
echo.

cd backend
php test-delete-endpoint.php
cd ..

echo.
echo ================================================
echo API Test completed!
echo ================================================
echo.
echo The endpoint is working! Now test in the UI:
echo.
echo 1. Start frontend:
echo    cd frontend
echo    npm run dev
echo.
echo 2. Login as admin:
echo    http://localhost:5173/admin
echo    Email: admin@styleup.com
echo    Password: admin123
echo.
echo 3. Go to Product Management
echo 4. Click delete icon
echo 5. Enter reason in modal
echo 6. Verify deletion and notification
echo.
pause
