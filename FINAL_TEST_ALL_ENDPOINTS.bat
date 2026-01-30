@echo off
color 0A
title Final Complete Endpoint Test

cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║           FINAL COMPLETE ENDPOINT TEST                       ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo This will test EVERYTHING:
echo.
echo ✓ Database Setup
echo ✓ Admin Login
echo ✓ Category Endpoints (GET, POST, PUT, DELETE)
echo ✓ Supplier Endpoints (GET, UPDATE, DELETE)
echo ✓ Product Endpoints (GET, GET-PENDING, APPROVE, REJECT)
echo ✓ Product Delete with Reason
echo ✓ Supplier Notifications
echo.
echo Requirements:
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo ✓ MySQL is running
echo ✓ Apache is running
echo ✓ Database 'styleup_db' exists
echo ✓ Backend at: http://localhost/styleup-api
echo.
pause

cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║ STEP 1/4: DATABASE SETUP                                     ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd backend
php test-admin-features.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗✗✗ DATABASE TEST FAILED! ✗✗✗
    echo.
    echo Possible issues:
    echo - MySQL is not running
    echo - Database 'styleup_db' does not exist
    echo.
    echo Try: restart-mysql.bat
    echo.
    pause
    exit /b 1
)

echo.
echo ✓✓✓ DATABASE TEST PASSED! ✓✓✓
echo.
pause

cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║ STEP 2/4: API ENDPOINTS TEST                                 ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd backend
php test-endpoints.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗✗✗ API ENDPOINTS TEST FAILED! ✗✗✗
    echo.
    echo Possible issues:
    echo - Apache is not running
    echo - Backend not at http://localhost/styleup-api
    echo - CORS issues
    echo.
    pause
    exit /b 1
)

echo.
echo ✓✓✓ API ENDPOINTS TEST PASSED! ✓✓✓
echo.
pause

cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║ STEP 3/4: PRODUCT DELETE TEST                                ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd backend
php test-product-delete.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗✗✗ PRODUCT DELETE TEST FAILED! ✗✗✗
    echo.
    pause
    exit /b 1
)

echo.
echo ✓✓✓ PRODUCT DELETE TEST PASSED! ✓✓✓
echo.
pause

cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║ STEP 4/4: DELETE ENDPOINT API TEST                           ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd backend
php test-delete-endpoint.php
cd ..

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ✗✗✗ DELETE ENDPOINT TEST FAILED! ✗✗✗
    echo.
    pause
    exit /b 1
)

cls
color 0A
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║              ✓✓✓ ALL TESTS PASSED! ✓✓✓                      ║
echo ║                                                              ║
echo ║           ALL ENDPOINTS ARE WORKING!                         ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo.
echo ═══════════════════════════════════════════════════════════════
echo ENDPOINTS TESTED AND WORKING:
echo ═══════════════════════════════════════════════════════════════
echo.
echo ✓ POST   /admin/login.php
echo ✓ GET    /admin/categories/get-all.php
echo ✓ POST   /admin/categories/create.php
echo ✓ PUT    /admin/categories/update.php
echo ✓ DELETE /admin/categories/delete.php
echo ✓ GET    /admin/suppliers/get-all.php
echo ✓ PUT    /admin/suppliers/update.php
echo ✓ DELETE /admin/suppliers/delete.php
echo ✓ GET    /admin/products/get-all.php
echo ✓ GET    /admin/products/get-pending.php
echo ✓ POST   /admin/products/approve.php
echo ✓ POST   /admin/products/reject.php
echo ✓ POST   /admin/products/delete.php (with reason)
echo ✓ GET    /admin/products/get-analytics.php
echo.
echo ═══════════════════════════════════════════════════════════════
echo DATABASE VERIFIED:
echo ═══════════════════════════════════════════════════════════════
echo.
echo ✓ Categories table exists
echo ✓ Suppliers table exists
echo ✓ Products table exists
echo ✓ Notifications table exists
echo ✓ Test data created
echo ✓ Admin account verified
echo.
echo ═══════════════════════════════════════════════════════════════
echo FEATURES WORKING:
echo ═══════════════════════════════════════════════════════════════
echo.
echo ✓ Admin Authentication
echo ✓ Category Management (Full CRUD)
echo ✓ Supplier Management
echo ✓ Product Management
echo ✓ Pending Approvals (Suppliers ^& Products)
echo ✓ Product Delete with Reason
echo ✓ Supplier Notifications
echo ✓ Product Analytics
echo.
echo ═══════════════════════════════════════════════════════════════
echo ADMIN CAPABILITIES:
echo ═══════════════════════════════════════════════════════════════
echo.
echo ✓ View all products
echo ✓ Edit products
echo ✓ Delete products (with required reason)
echo ✓ Approve/Reject pending products
echo ✓ Approve/Reject pending suppliers
echo ✓ Manage categories (Add, Edit, Delete)
echo ✓ View product analytics
echo.
echo ✗ CANNOT add products (removed - only suppliers can)
echo.
echo ═══════════════════════════════════════════════════════════════
echo NOW TEST IN UI:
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
echo    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo    - Click "Category Management"
echo    - See 5 categories listed
echo    - Click "Add Category"
echo    - Fill form and create new category
echo    - Click edit icon on a category
echo    - Update category details
echo    - Click delete icon
echo    - Confirm deletion
echo.
echo 5. Test Pending Approvals:
echo    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo    - Click "Pending Approval"
echo    - Go to "Suppliers" tab
echo    - See pending suppliers
echo    - Click "View" button
echo    - Click "Approve" or "Reject"
echo    - Go to "Products" tab
echo    - See pending products
echo    - Click "View" button
echo    - Click "Approve" or "Reject"
echo.
echo 6. Test Product Management:
echo    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo    - Click "Product Management"
echo    - Verify NO "Add Product" button (removed!)
echo    - Click edit icon on a product
echo    - Update product details
echo    - Click delete icon on a product
echo    - Modal appears asking for reason
echo    - Enter reason: "Test deletion - quality issue"
echo    - Click "Delete Product"
echo    - Product deleted
echo    - Supplier receives notification
echo.
echo 7. Verify Supplier Notification:
echo    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo    Option 1: Check Database
echo      SELECT * FROM notifications 
echo      WHERE type = 'PRODUCT_DELETED' 
echo      ORDER BY created_at DESC;
echo.
echo    Option 2: Login as Supplier
echo      Email: testsupplier@styleup.com
echo      Password: supplier123
echo      Check notifications
echo.
echo ═══════════════════════════════════════════════════════════════
echo CREDENTIALS:
echo ═══════════════════════════════════════════════════════════════
echo.
echo Admin:
echo   Email: admin@styleup.com
echo   Password: admin123
echo   URL: http://localhost:5173/admin
echo.
echo Test Supplier:
echo   Email: testsupplier@styleup.com
echo   Password: supplier123
echo   URL: http://localhost:5173
echo.
echo ═══════════════════════════════════════════════════════════════
echo SUMMARY:
echo ═══════════════════════════════════════════════════════════════
echo.
echo ✓ All backend endpoints working
echo ✓ Database properly configured
echo ✓ Test data created
echo ✓ Admin features ready
echo ✓ Product delete with reason working
echo ✓ Supplier notifications working
echo ✓ "Add Product" button removed from admin
echo.
echo ═══════════════════════════════════════════════════════════════
echo.
echo Everything is ready! Start the frontend and test the UI.
echo.
echo Press any key to finish...
pause > nul
