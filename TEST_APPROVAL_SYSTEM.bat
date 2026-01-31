@echo off
echo ========================================
echo   APPROVAL SYSTEM - TESTING GUIDE
echo ========================================
echo.
echo This guide will help you test the two-tier approval system.
echo.
echo PREREQUISITES:
echo   1. XAMPP/Apache is running
echo   2. MySQL is running
echo   3. Frontend dev server is running (npm run dev)
echo   4. Database is set up
echo.
pause
echo.
echo ========================================
echo   TEST 1: SUPPLIER APPROVAL
echo ========================================
echo.
echo STEP 1: Register New Supplier
echo   - Go to: http://localhost:5173
echo   - Click "Register"
echo   - Email: newsupplier@test.com
echo   - Password: password123
echo   - Name: Test Supplier Business
echo   - Account Type: Supplier
echo   - Click "Register"
echo.
pause
echo.
echo STEP 2: Try to Login (Should FAIL)
echo   - Email: newsupplier@test.com
echo   - Password: password123
echo   - Expected: "Supplier account pending approval"
echo.
pause
echo.
echo STEP 3: Check Database
echo   - Open phpMyAdmin: http://localhost/phpmyadmin
echo   - Database: styleup_db
echo   - Table: supplier
echo   - Find: newsupplier@test.com
echo   - Check: approval_status = 'PENDING'
echo.
pause
echo.
echo STEP 4: Admin Approves Supplier
echo   - Login as admin:
echo     Email: admin@styleup.com
echo     Password: admin123
echo   - Go to: Pending Approval section
echo   - Click: Pending Suppliers tab
echo   - Find: Test Supplier Business
echo   - Click: Approve button
echo   - Expected: Success message
echo.
pause
echo.
echo STEP 5: Supplier Can Now Login
echo   - Logout from admin
echo   - Login as supplier:
echo     Email: newsupplier@test.com
echo     Password: password123
echo   - Expected: Login SUCCESS
echo   - Check: Notification bell has approval message
echo.
pause
echo.
echo ========================================
echo   TEST 2: PRODUCT APPROVAL
echo ========================================
echo.
echo STEP 1: Create New Product
echo   - In Supplier Dashboard
echo   - Go to: Products tab
echo   - Click: Add Product button
echo   - Fill in:
echo     Name: Test Fashion Item
echo     Description: A beautiful test product
echo     Price: 49.99
echo     Category: Fashion
echo     Stock: 100
echo   - Click: Create Product
echo   - Expected: "Product created and pending approval"
echo.
pause
echo.
echo STEP 2: Check Product NOT Visible
echo   - Logout from supplier
echo   - Go to: Shop page
echo   - Search for: "Test Fashion Item"
echo   - Expected: Product NOT found
echo.
pause
echo.
echo STEP 3: Check Supplier Dashboard
echo   - Login as supplier again
echo   - Go to: Products tab
echo   - Find: Test Fashion Item
echo   - Check: Yellow "Pending Approval" badge
echo.
pause
echo.
echo STEP 4: Admin Approves Product
echo   - Login as admin
echo   - Go to: Pending Approval section
echo   - Click: Pending Products tab
echo   - Find: Test Fashion Item
echo   - Click: View to see details
echo   - Click: Approve button
echo   - Expected: Success message
echo.
pause
echo.
echo STEP 5: Product NOW Visible
echo   - Logout from admin
echo   - Go to: Shop page
echo   - Search for: "Test Fashion Item"
echo   - Expected: Product NOW FOUND
echo   - Can add to cart and purchase
echo.
pause
echo.
echo STEP 6: Supplier Sees Notification
echo   - Login as supplier
echo   - Click: Notification bell
echo   - Check: "Product Approved" notification
echo   - Go to: Products tab
echo   - Check: Green "Approved" badge
echo.
pause
echo.
echo ========================================
echo   TEST 3: UNAPPROVED SUPPLIER UI
echo ========================================
echo.
echo NOTE: This test requires creating another supplier
echo       and manually setting approval_status to PENDING
echo       in the database to bypass login block.
echo.
echo STEP 1: Create Pending Supplier in Database
echo   - Run this SQL in phpMyAdmin:
echo.
echo   INSERT INTO users (email, password, role, status)
echo   VALUES ('pending@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'SUPPLIER', 'ACTIVE');
echo.
echo   INSERT INTO supplier (business_name, contact, user_id, approval_status)
echo   VALUES ('Pending Supplier', '+1-555-9999', LAST_INSERT_ID(), 'PENDING');
echo.
pause
echo.
echo STEP 2: Temporarily Allow Login
echo   - Modify Auth.class.php line 120
echo   - Comment out the approval check
echo   - Or set approval_status to APPROVED temporarily
echo.
pause
echo.
echo STEP 3: Check Supplier Dashboard
echo   - Login as: pending@test.com / password123
echo   - Go to: Products tab
echo   - Check: Yellow warning banner displayed
echo   - Check: "Add Product" button is DISABLED (grayed out)
echo   - Try clicking: Should show error toast
echo.
pause
echo.
echo ========================================
echo   TESTING COMPLETE!
echo ========================================
echo.
echo If all tests passed, your approval system is working correctly!
echo.
echo DOCUMENTATION:
echo   - APPROVAL_WORKFLOW_COMPLETE.md - Full details
echo   - APPROVAL_WORKFLOW_DIAGRAM.md - Visual flowcharts
echo   - TEST_APPROVAL_WORKFLOW.md - Detailed testing
echo   - APPROVAL_QUICK_REFERENCE.md - Quick reference
echo.
echo ADMIN CREDENTIALS:
echo   Email: admin@styleup.com
echo   Password: admin123
echo.
pause
