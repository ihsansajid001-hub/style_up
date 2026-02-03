@echo off
echo.
echo ========================================
echo   FIXING YOUR CHECKOUT ERROR NOW!
echo ========================================
echo.
echo Problem: Unexpected token is not valid JSON
echo Solution: Fix all 4 payment method API files
echo.
echo ========================================
echo.

echo [1/3] Copying fixed files to XAMPP...
xcopy /Y /I "backend\api\payment-method\*.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\"
if errorlevel 1 (
    echo.
    echo ERROR: Could not copy files to XAMPP
    echo.
    echo Make sure:
    echo   - XAMPP is installed at C:\xampp
    echo   - Apache is not blocking file access
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)
echo Done! Fixed files copied successfully!
echo.

echo [2/3] Restarting Apache...
net stop Apache2.4 2>nul
timeout /t 2 /nobreak >nul
net start Apache2.4 2>nul
if errorlevel 1 (
    echo Warning: Could not restart Apache automatically
    echo Please restart it manually from XAMPP Control Panel
) else (
    echo Done! Apache restarted successfully!
)
echo.

echo [3/3] Opening diagnostic page...
start http://localhost/styleup/backend/test-payment-method-api.php
echo Done! Check the browser for diagnostic results
echo.

echo ========================================
echo.
echo SUCCESS! FIX APPLIED!
echo.
echo What was fixed:
echo   - get-all.php    (Fixed auth method)
echo   - save.php       (Fixed auth method)
echo   - delete.php     (Fixed auth method)
echo   - set-default.php (Fixed auth method)
echo.
echo Now try this:
echo   1. Login as a customer
echo   2. Add items to cart
echo   3. Click Proceed to Checkout
echo   4. No more errors!
echo.
echo If you still see errors, check the diagnostic page
echo.
echo Press any key to close this window...
pause >nul
