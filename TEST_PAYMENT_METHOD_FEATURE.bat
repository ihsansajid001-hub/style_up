@echo off
echo ========================================
echo PAYMENT METHOD FEATURE - COMPLETE TEST
echo ========================================
echo.
echo This will test the new payment method saving feature
echo.
pause

echo.
echo [1/3] Testing Payment Method API Endpoints...
echo.
php backend/test-payment-method-api.php
echo.

echo [2/3] Checking Database Tables...
echo.
php backend/check-payment-tables.php
echo.

echo [3/3] Testing Complete Checkout Flow...
echo.
echo Please test manually in the browser:
echo 1. Go to http://localhost:5173
echo 2. Login as a customer
echo 3. Add items to cart
echo 4. Go to checkout
echo 5. You should see:
echo    - Saved payment methods (if any)
echo    - Option to use saved card or enter new card
echo    - Checkbox to "Save payment method for future purchases"
echo 6. Complete the order with the checkbox checked
echo 7. Go back to checkout - you should see your saved card!
echo.

echo ========================================
echo TEST COMPLETE!
echo ========================================
echo.
echo Next Steps:
echo 1. Start your frontend: npm run dev (in frontend folder)
echo 2. Make sure Apache and MySQL are running
echo 3. Test the checkout flow in your browser
echo.
pause
