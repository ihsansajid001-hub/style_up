@echo off
color 0A
title Complete Admin Features Setup and Test

echo ================================================
echo COMPLETE ADMIN FEATURES SETUP AND TEST
echo ================================================
echo.
echo This script will:
echo [1] Setup database with SQL
echo [2] Verify database with PHP
echo [3] Test all API endpoints
echo [4] Show you next steps
echo.
echo REQUIREMENTS:
echo - MySQL must be running
echo - Apache must be running  
echo - Database 'styleup_db' must exist
echo - Backend at: http://localhost/styleup-api
echo.
echo ================================================
pause

cls
echo ================================================
echo [1/3] SETTING UP DATABASE
echo ================================================
echo.
echo Running SQL setup script...
echo.

mysql -u root styleup_db < backend/database/setup-admin-features.sql

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗ ERROR: Database setup failed!
    echo.
    echo Possible issues:
    echo - MySQL is not running
    echo - Database 'styleup_db' does not exist
    echo - Wrong MySQL credentials
    echo.
    echo Try running: restart-mysql.bat
    echo.
    pause
    exit /b 1
)

echo.
echo ✓ Database setup completed!
echo.
pause

cls
echo ================================================
echo [2/3] VERIFYING DATABASE
echo ================================================
echo.
echo Running PHP verification tests...
echo.

cd backend
php test-admin-features.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗ ERROR: Database verification failed!
    echo.
    pause
    exit /b 1
)

echo.
echo ✓ Database verification completed!
echo.
pause

cls
echo ================================================
echo [3/3] TESTING API ENDPOINTS
echo ================================================
echo.
echo Testing all admin API endpoints...
echo.

cd backend
php test-endpoints.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗ ERROR: Endpoint tests failed!
    echo.
    echo Possible issues:
    echo - Apache is not running
    echo - Backend not at http://localhost/styleup-api
    echo - CORS issues
    echo.
    pause
    exit /b 1
)

cls
color 0A
echo ================================================
echo ✓✓✓ ALL TESTS PASSED! ✓✓✓
echo ================================================
echo.
echo Your admin features are ready to use!
echo.
echo ================================================
echo WHAT WAS CREATED:
echo ================================================
echo.
echo DATABASE:
echo  ✓ 5 Categories (Fashion, Decorations, etc.)
echo  ✓ 1 Pending Supplier (Test Supplier Co.)
echo  ✓ 1 Pending Product (Test Pending Product)
echo  ✓ Admin account verified
echo.
echo API ENDPOINTS TESTED:
echo  ✓ Admin Login
echo  ✓ Category Management (GET, POST, PUT, DELETE)
echo  ✓ Supplier Management (GET)
echo  ✓ Product Management (GET, Approve, Reject)
echo.
echo ================================================
echo NEXT STEPS - START TESTING:
echo ================================================
echo.
echo 1. Start your frontend (in a NEW terminal):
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
echo.
echo    A. CATEGORY MANAGEMENT
echo       - Click "Category Management"
echo       - Add new category
echo       - Edit existing category
echo       - Delete category
echo       - Search categories
echo.
echo    B. PENDING SUPPLIERS
echo       - Click "Pending Approval"
echo       - Go to "Suppliers" tab
echo       - Click "View" on Test Supplier Co.
echo       - Click "Approve" or "Reject"
echo.
echo    C. PENDING PRODUCTS
echo       - Stay in "Pending Approval"
echo       - Go to "Products" tab
echo       - Click "View" on Test Pending Product
echo       - Click "Approve" or "Reject"
echo.
echo ================================================
echo CREDENTIALS:
echo ================================================
echo.
echo Admin:
echo   Email: admin@styleup.com
echo   Password: admin123
echo.
echo Test Supplier:
echo   Email: testsupplier@styleup.com
echo   Password: supplier123
echo.
echo ================================================
echo Ready to start? Press any key to finish...
echo ================================================
pause > nul
