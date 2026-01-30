@echo off
color 0B
echo ================================================
echo TESTING ALL ADMIN API ENDPOINTS
echo ================================================
echo.
echo This script will test:
echo 1. Admin Login
echo 2. Category Endpoints (GET, POST, PUT, DELETE)
echo 3. Supplier Endpoints (GET)
echo 4. Product Endpoints (GET pending, GET all, Approve, Reject)
echo.
echo Make sure:
echo - MySQL is running
echo - Apache is running
echo - Backend is at: http://localhost/styleup-api
echo.
pause

echo.
echo Running endpoint tests...
echo.

cd backend
php test-endpoints.php
cd ..

echo.
echo ================================================
echo Test completed!
echo ================================================
echo.
echo If all tests passed, you can now:
echo 1. Start frontend: cd frontend ^&^& npm run dev
echo 2. Login to admin: http://localhost:5173/admin
echo 3. Test the UI features
echo.
pause
