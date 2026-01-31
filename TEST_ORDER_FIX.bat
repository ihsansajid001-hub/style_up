@echo off
echo ========================================
echo Testing Order System Fix
echo ========================================
echo.

echo Step 1: Checking if customer profile exists...
php backend/check-database.php
echo.

echo Step 2: Testing order creation endpoint...
echo (You'll need to test this from the frontend)
echo.

echo ========================================
echo INSTRUCTIONS:
echo ========================================
echo 1. Make sure Apache and MySQL are running
echo 2. Start the frontend: npm run dev (in frontend folder)
echo 3. Login as a customer
echo 4. Add items to cart
echo 5. Go to checkout and place an order
echo 6. Check your order history page
echo.
echo The order should now appear in your order history!
echo ========================================
pause
