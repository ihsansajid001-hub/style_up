@echo off
echo ========================================
echo   Copying ALL Fixed Files to XAMPP
echo ========================================
echo.

REM Create directories if they don't exist
if not exist "C:\xampp\htdocs\styleup\backend\api\orders" mkdir "C:\xampp\htdocs\styleup\backend\api\orders"
if not exist "C:\xampp\htdocs\styleup\backend\api\payment-method" mkdir "C:\xampp\htdocs\styleup\backend\api\payment-method"

echo [1/3] Copying CORS configuration...
copy /Y "backend\.htaccess" "C:\xampp\htdocs\styleup\backend\.htaccess"

echo [2/3] Copying Order API files...
copy /Y "backend\api\orders\*.php" "C:\xampp\htdocs\styleup\backend\api\orders\"

echo [3/3] Copying Payment Method API files...
copy /Y "backend\api\payment-method\*.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\"

echo.
echo Files copied successfully!
echo.

echo ========================================
echo   Restarting Apache...
echo ========================================
net stop Apache2.4
timeout /t 2 /nobreak >nul
net start Apache2.4

echo.
echo ========================================
echo   ALL DONE!
echo ========================================
echo.
echo FIXES APPLIED:
echo   - CORS now supports both port 5173 and 5174
echo   - All payment-method APIs updated
echo   - Order creation API ready
echo.
echo You can now test the checkout page!
echo.
pause
