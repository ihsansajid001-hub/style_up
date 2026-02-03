@echo off
echo.
echo ========================================
echo   TESTING CHECKOUT PAGE
echo ========================================
echo.
echo Opening your website...
echo.
start http://localhost/styleup
echo.
echo Now do this:
echo.
echo 1. Login as a customer
echo    Email: customer@test.com
echo    Password: password123
echo.
echo 2. Add some items to cart
echo.
echo 3. Click "Proceed to Checkout"
echo.
echo 4. Check if you see any errors in browser console
echo    (Press F12 to open console)
echo.
echo ========================================
echo.
echo If you see the error again:
echo   "Unexpected token is not valid JSON"
echo.
echo Then the files were NOT copied to XAMPP yet.
echo Run COPY_FILES_ONLY.bat first!
echo.
echo ========================================
echo.
pause
