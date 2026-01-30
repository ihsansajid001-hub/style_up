@echo off
color 0A
title Complete Admin Features Test

echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║          COMPLETE ADMIN FEATURES TEST SUITE                  ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo This will test ALL admin features:
echo.
echo [1] Database Setup and Verification
echo [2] All API Endpoints
echo [3] Product Delete with Reason
echo [4] Supplier Notifications
echo.
echo Requirements:
echo - MySQL running
echo - Apache running
echo - Database: styleup_db exists
echo - Backend: http://localhost/styleup-api
echo.
pause

cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║ [1/3] DATABASE SETUP AND VERIFICATION                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd backend
php test-admin-features.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗ Database test failed!
    pause
    exit /b 1
)

pause

cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║ [2/3] API ENDPOINTS TEST                                     ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd backend
php test-endpoints.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗ API endpoints test failed!
    pause
    exit /b 1
)

pause

cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║ [3/3] PRODUCT DELETE WITH REASON TEST                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd backend
php test-delete-endpoint.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗ Product delete test failed!
    pause
    exit /b 1
)

cls
color 0A
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║              ✓✓✓ ALL TESTS PASSED! ✓✓✓                      ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo ═══════════════════════════════════════════════════════════════
echo WHAT WAS TESTED:
echo ═══════════════════════════════════════════════════════════════
echo.
echo ✓ Database Setup
echo   - Categories table
echo   - Suppliers table
echo   - Products table
echo   - Notifications table
echo   - Test data created
echo.
echo ✓ API Endpoints
echo   - Admin login
echo   - Category CRUD
echo   - Supplier management
echo   - Product management
echo   - Pending approvals
echo.
echo ✓ Product Delete Feature
echo   - Delete with reason
echo   - Supplier notification
echo   - Database transaction
echo   - API endpoint
echo.
echo ═══════════════════════════════════════════════════════════════
echo FEATURES READY TO USE:
echo ═══════════════════════════════════════════════════════════════
echo.
echo 1. CATEGORY MANAGEMENT
echo    - Add, Edit, Delete categories
echo    - Search and filter
echo    - Active/Inactive toggle
echo.
echo 2. PENDING APPROVALS
echo    - Supplier verification
echo    - Product approval/rejection
echo    - View details modal
echo.
echo 3. PRODUCT MANAGEMENT
echo    - View all products
echo    - Edit products
echo    - Delete with reason (NEW!)
echo    - Supplier gets notified (NEW!)
echo.
echo ═══════════════════════════════════════════════════════════════
echo NEXT STEPS - TEST IN UI:
echo ═══════════════════════════════════════════════════════════════
echo.
echo 1. Start Frontend (in NEW terminal):
echo    cd frontend
echo    npm run dev
echo.
echo 2. Open Browser:
echo    http://localhost:5173/admin
echo.
echo 3. Login:
echo    Email: admin@styleup.com
echo    Password: admin123
echo.
echo 4. Test Category Management:
echo    - Click "Category Management"
echo    - Add new category
echo    - Edit existing category
echo    - Delete category
echo.
echo 5. Test Pending Approvals:
echo    - Click "Pending Approval"
echo    - Review pending suppliers
echo    - Review pending products
echo    - Approve or reject items
echo.
echo 6. Test Product Delete with Reason:
echo    - Click "Product Management"
echo    - Click delete icon on any product
echo    - Modal appears asking for reason
echo    - Enter reason (e.g., "Quality issue")
echo    - Click "Delete Product"
echo    - Product deleted
echo    - Supplier receives notification
echo.
echo ═══════════════════════════════════════════════════════════════
echo VERIFY SUPPLIER NOTIFICATION:
echo ═══════════════════════════════════════════════════════════════
echo.
echo Option 1: Check Database
echo   Run this SQL query:
echo   SELECT * FROM notifications 
echo   WHERE type = 'PRODUCT_DELETED' 
echo   ORDER BY created_at DESC;
echo.
echo Option 2: Login as Supplier
echo   Email: testsupplier@styleup.com
echo   Password: supplier123
echo   Check notifications in supplier dashboard
echo.
echo ═══════════════════════════════════════════════════════════════
echo CREDENTIALS:
echo ═══════════════════════════════════════════════════════════════
echo.
echo Admin:
echo   Email: admin@styleup.com
echo   Password: admin123
echo.
echo Test Supplier:
echo   Email: testsupplier@styleup.com
echo   Password: supplier123
echo.
echo ═══════════════════════════════════════════════════════════════
echo.
echo Ready to test in UI? Press any key to finish...
echo.
pause > nul
