@echo off
echo Copying fixed CORS files to XAMPP...

REM Copy backend .htaccess with fixed CORS
copy /Y "backend\.htaccess" "C:\xampp\htdocs\styleup\backend\.htaccess"

REM Copy fixed payment-method API
copy /Y "backend\api\payment-method\get-all.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\get-all.php"

echo.
echo Files copied! Now restarting Apache...
echo.

REM Restart Apache
net stop Apache2.4
timeout /t 2 /nobreak >nul
net start Apache2.4

echo.
echo Done! CORS should now work on port 5174
echo.
pause
