@echo off
echo ================================================
echo TESTING ADMIN FEATURES
echo ================================================
echo.
echo This script will:
echo 1. Test database connection
echo 2. Check existing data
echo 3. Create test data if needed
echo 4. Verify admin account
echo.
pause

cd backend
php test-admin-features.php

echo.
echo ================================================
echo Test completed!
echo ================================================
echo.
echo You can now:
echo 1. Start your frontend: cd frontend ^&^& npm run dev
echo 2. Login to admin: http://localhost:5173/admin
echo 3. Test the features!
echo.
pause
