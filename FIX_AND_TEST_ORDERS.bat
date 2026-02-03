@echo off
echo ========================================
echo   FIX AND TEST ORDER CREATION
echo ========================================
echo.

echo Step 1: Checking customer profiles...
echo ----------------------------------------
php backend/check-customer-profile.php
echo.

echo Step 2: Testing order creation endpoint...
echo ----------------------------------------
php backend/test-order-creation.php
echo.

echo ========================================
echo   TESTS COMPLETE
echo ========================================
echo.
echo If all checks passed, try placing an order:
echo 1. Run START_FRONTEND.bat
echo 2. Login as a customer
echo 3. Add items to cart
echo 4. Go to checkout
echo 5. Place an order
echo.
echo If you still get errors, check:
echo - Browser console (F12)
echo - Network tab for the API response
echo - Apache error log: C:\xampp\apache\logs\error.log
echo.
pause
