@echo off
echo ========================================
echo   FIXING TRASH API ENDPOINT
echo ========================================
echo.

echo Copying fixed trash endpoint to XAMPP...
xcopy /Y "backend\api\admin\trash\get-all.php" "C:\xampp\htdocs\styleup\backend\api\admin\trash\"

echo.
echo Restarting Apache...
net stop Apache2.4
timeout /t 2 /nobreak >nul
net start Apache2.4

echo.
echo ========================================
echo   TRASH API FIXED!
echo ========================================
echo.
echo The trash endpoint should now work properly.
echo Refresh your admin dashboard to see the changes.
echo.
pause
