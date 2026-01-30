@echo off
color 0A
echo ================================================
echo COMPLETE ADMIN FEATURES SETUP AND TEST
echo ================================================
echo.
echo This script will:
echo 1. Setup database with SQL script
echo 2. Run PHP test to verify everything
echo 3. Show you what to do next
echo.
echo REQUIREMENTS:
echo - MySQL must be running
echo - Database 'styleup_db' must exist
echo.
pause

echo.
echo ================================================
echo STEP 1: Setting up database...
echo ================================================
echo.

mysql -u root styleup_db < backend/database/setup-admin-features.sql

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Database setup failed!
    echo Make sure MySQL is running and styleup_db exists.
    pause
    exit /b 1
)

echo.
echo ✓ Database setup completed!
echo.
pause

echo.
echo ================================================
echo STEP 2: Running PHP tests...
echo ================================================
echo.

cd backend
php test-admin-features.php
cd ..

echo.
echo ================================================
echo SETUP COMPLETE!
echo ================================================
echo.
echo NEXT STEPS:
echo ================================================
echo.
echo 1. Start your frontend (in a new terminal):
echo    cd frontend
echo    npm run dev
echo.
echo 2. Open your browser:
echo    http://localhost:5173/admin
echo.
echo 3. Login with:
echo    Email: admin@styleup.com
echo    Password: admin123
echo.
echo 4. Test these features:
echo    - Category Management (add, edit, delete)
echo    - Pending Approvals - Suppliers tab
echo    - Pending Approvals - Products tab
echo.
echo ================================================
pause
