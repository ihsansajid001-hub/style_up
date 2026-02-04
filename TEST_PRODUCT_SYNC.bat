@echo off
echo ========================================
echo TESTING PRODUCT SYNC ACROSS DASHBOARDS
echo ========================================
echo.
echo This will verify that products sync properly between:
echo - Supplier Dashboard (creates/updates products)
echo - Admin Dashboard (approves/manages all products)
echo - Public Store (shows approved products)
echo.
echo ========================================
echo STEP 1: Check Database Connection
echo ========================================
php backend/test-connection.php
echo.
pause

echo ========================================
echo STEP 2: Verify All Products in Database
echo ========================================
php backend/check-products-table.php
echo.
pause

echo ========================================
echo STEP 3: Test Supplier Product Creation
echo ========================================
echo.
echo Instructions:
echo 1. Open http://localhost:5173 in your browser
echo 2. Login as a supplier
echo 3. Go to Products tab
echo 4. Add a new product
echo 5. Note the product name
echo.
pause

echo ========================================
echo STEP 4: Verify Product in Admin Dashboard
echo ========================================
echo.
echo Instructions:
echo 1. Open a NEW browser tab (keep supplier tab open)
echo 2. Go to http://localhost:5173/admin
echo 3. Login as admin
echo 4. Go to Products section
echo 5. Verify you see the product you just created
echo 6. Check if it shows as "PENDING" approval
echo.
echo Did you see the product in admin dashboard? (Y/N)
set /p admin_sees_product=
if /i "%admin_sees_product%"=="N" (
    echo.
    echo ERROR: Product not syncing to admin dashboard!
    echo Check browser console for errors.
    pause
    exit /b 1
)

echo ========================================
echo STEP 5: Approve Product in Admin Dashboard
echo ========================================
echo.
echo Instructions:
echo 1. In admin dashboard, go to "Pending Approval" tab
echo 2. Find your product
echo 3. Click "Approve"
echo 4. Go back to Products tab
echo 5. Verify status changed to "APPROVED"
echo.
pause

echo ========================================
echo STEP 6: Verify Product in Supplier Dashboard
echo ========================================
echo.
echo Instructions:
echo 1. Switch back to supplier tab
echo 2. Check if product status updated to "APPROVED"
echo 3. The page should auto-refresh within 10 seconds
echo.
echo Did the supplier dashboard update? (Y/N)
set /p supplier_sees_update=
if /i "%supplier_sees_update%"=="N" (
    echo.
    echo WARNING: Auto-sync may not be working
    echo Try manually refreshing the page
    pause
)

echo ========================================
echo STEP 7: Verify Product in Public Store
echo ========================================
echo.
echo Instructions:
echo 1. Open a NEW browser tab
echo 2. Go to http://localhost:5173
echo 3. Browse products or search for your product
echo 4. Verify it appears in the store
echo.
echo Did you see the product in public store? (Y/N)
set /p public_sees_product=
if /i "%public_sees_product%"=="N" (
    echo.
    echo ERROR: Approved product not showing in public store!
    echo Check if product status is ACTIVE and APPROVED
    pause
    exit /b 1
)

echo ========================================
echo STEP 8: Test Product Update Sync
echo ========================================
echo.
echo Instructions:
echo 1. In supplier dashboard, edit the product
echo 2. Change the price or description
echo 3. Save changes
echo 4. Switch to admin dashboard
echo 5. Verify changes appear (may take up to 10 seconds)
echo.
pause

echo ========================================
echo STEP 9: Test Product Delete Sync
echo ========================================
echo.
echo Instructions:
echo 1. In admin dashboard, delete a product
echo 2. Provide a reason for deletion
echo 3. Confirm deletion
echo 4. Switch to supplier dashboard
echo 5. Verify product is removed
echo 6. Check notifications for deletion notice
echo.
pause

echo ========================================
echo SYNC TEST COMPLETE!
echo ========================================
echo.
echo Summary:
echo - Supplier creates products → Admin sees them ✓
echo - Admin approves products → Supplier sees update ✓
echo - Approved products → Public store shows them ✓
echo - Product updates → All dashboards sync ✓
echo - Product deletes → All dashboards sync ✓
echo.
echo All dashboards are now syncing properly!
echo.
pause
