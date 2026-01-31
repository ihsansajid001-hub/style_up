@echo off
echo ========================================
echo TRASH SYSTEM - READY TO TEST
echo ========================================
echo.
echo WHAT'S WORKING:
echo - Delete products/users/suppliers/orders = Goes to trash
echo - View all trash items in Admin Dashboard
echo - Restore from trash = Item comes back + Notification sent
echo - Permanent delete from trash = Gone forever
echo.
echo ========================================
echo HOW TO TEST:
echo ========================================
echo.
echo 1. Login as Admin: admin@styleup.com / admin123
echo.
echo 2. DELETE SOMETHING:
echo    - Go to Products tab, delete a product
echo    - Go to Users tab, delete a user
echo    - Go to Suppliers tab, delete a supplier
echo    - Go to Orders tab, delete an order
echo.
echo 3. VIEW TRASH:
echo    - Click "Trash" in admin sidebar
echo    - You'll see all deleted items
echo.
echo 4. RESTORE AN ITEM:
echo    - Click restore button (circular arrow)
echo    - Item comes back to its original place
echo    - Supplier/Customer gets notification!
echo.
echo 5. PERMANENT DELETE:
echo    - Click delete button (trash icon)
echo    - Item is gone forever
echo.
echo ========================================
echo NOTIFICATIONS ON RESTORE:
echo ========================================
echo - Product restored = Supplier gets notified
echo - Order restored = Customer gets notified
echo.
echo Press any key to start dev server...
pause > nul
cd frontend
npm run dev
