@echo off
echo ========================================
echo   TEST ORDER COMMENTS SYSTEM
echo ========================================
echo.
echo This will help you test the order comments feature
echo.
echo STEP 1: Restart Frontend Dev Server
echo ----------------------------------------
echo 1. Stop the current dev server (Ctrl+C in the terminal)
echo 2. Run: cd frontend
echo 3. Run: npm run dev
echo.
echo STEP 2: Test as Supplier
echo ----------------------------------------
echo 1. Open: http://localhost:5173
echo 2. Login as supplier:
echo    Email: supplier@styleup.com
echo    Password: supplier123
echo 3. Go to Orders tab
echo 4. Find a PENDING or PROCESSING order
echo 5. Click to expand order details
echo 6. Type in the comment box: "Product out of stock"
echo 7. Click "Cancel Order"
echo 8. Verify success message appears
echo.
echo STEP 3: Test as Customer
echo ----------------------------------------
echo 1. Logout from supplier account
echo 2. Login as customer:
echo    Email: customer@styleup.com
echo    Password: customer123
echo 3. Go to Profile -^> Order History
echo 4. Find the cancelled order
echo 5. Expand order details
echo 6. Verify RED BOX appears with:
echo    "Cancellation Reason: Product out of stock"
echo.
echo STEP 4: Test Other Scenarios
echo ----------------------------------------
echo Try these:
echo - Refund with reason (gray box)
echo - Ship with tracking (blue box)
echo - Update without comment (no box)
echo.
echo ========================================
echo   EXPECTED RESULTS
echo ========================================
echo.
echo Supplier Side:
echo - Comment textarea appears below order items
echo - Placeholder text shows example
echo - Comment clears after successful update
echo - "Refund Order" button appears
echo.
echo Customer Side:
echo - Cancellation Reason: RED box
echo - Refund Reason: GRAY box
echo - Supplier Note: BLUE box
echo - Only shows if comment exists
echo.
echo ========================================
pause
