@echo off
echo ========================================
echo   TEST REAL-TIME NOTIFICATIONS
echo ========================================
echo.
echo This will help you test all notification types
echo.
echo ========================================
echo   TEST 1: Product Approval Notification
echo ========================================
echo.
echo 1. Login as SUPPLIER:
echo    Email: supplier@styleup.com
echo    Password: supplier123
echo.
echo 2. Add a new product (it will be PENDING)
echo.
echo 3. Logout and login as ADMIN:
echo    Email: admin@styleup.com
echo    Password: admin123
echo.
echo 4. Go to "Pending Approval" tab
echo.
echo 5. Click "Approve" on the product
echo.
echo 6. Logout and login as SUPPLIER again
echo.
echo 7. Click the notification bell (should show "1")
echo.
echo 8. You should see:
echo    "Your product '[name]' has been approved and is now live!"
echo.
pause
echo.
echo ========================================
echo   TEST 2: Product Rejection Notification
echo ========================================
echo.
echo 1. Login as ADMIN
echo.
echo 2. Go to "Pending Approval" tab
echo.
echo 3. Enter rejection reason: "Images are low quality"
echo.
echo 4. Click "Reject"
echo.
echo 5. Logout and login as SUPPLIER
echo.
echo 6. Click notification bell
echo.
echo 7. You should see:
echo    "Your product '[name]' has been rejected. Reason: Images are low quality"
echo.
pause
echo.
echo ========================================
echo   TEST 3: New Order Notification (Supplier)
echo ========================================
echo.
echo 1. Login as CUSTOMER:
echo    Email: customer@styleup.com
echo    Password: customer123
echo.
echo 2. Add supplier products to cart
echo.
echo 3. Proceed to checkout and place order
echo.
echo 4. Logout and login as SUPPLIER
echo.
echo 5. Click notification bell
echo.
echo 6. You should see:
echo    "New order #ORD-2026-XXXX has been placed with your products!"
echo.
pause
echo.
echo ========================================
echo   TEST 4: Order Placed Notification (Customer)
echo ========================================
echo.
echo 1. Login as CUSTOMER
echo.
echo 2. Place an order
echo.
echo 3. Click notification bell immediately
echo.
echo 4. You should see:
echo    "Your order #ORD-2026-XXXX has been placed successfully!"
echo.
pause
echo.
echo ========================================
echo   TEST 5: Order Status Update Notification
echo ========================================
echo.
echo 1. Login as SUPPLIER
echo.
echo 2. Go to Orders tab
echo.
echo 3. Expand an order
echo.
echo 4. Add comment: "Shipped via FedEx"
echo.
echo 5. Click "Mark as Shipped"
echo.
echo 6. Logout and login as CUSTOMER
echo.
echo 7. Click notification bell
echo.
echo 8. You should see:
echo    "Your order #ORD-2026-XXXX has been shipped. Note: Shipped via FedEx"
echo.
pause
echo.
echo ========================================
echo   EXPECTED RESULTS
echo ========================================
echo.
echo Notification Bell:
echo - Shows red badge with unread count
echo - Dropdown shows recent notifications
echo - Click notification to mark as read
echo - Badge count decreases
echo.
echo Notification Types:
echo - Product Approved: Green checkmark
echo - Product Rejected: Red X
echo - New Order: Blue shopping cart
echo - Order Placed: Green checkmark
echo - Order Status: Varies by status
echo.
echo ========================================
echo   TROUBLESHOOTING
echo ========================================
echo.
echo If notifications don't appear:
echo 1. Hard refresh browser (Ctrl + Shift + R)
echo 2. Check browser console for errors
echo 3. Verify you're logged in as correct user
echo 4. Check notification bell icon in navbar
echo.
echo ========================================
pause
