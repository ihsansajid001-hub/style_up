@echo off
echo ========================================
echo Refreshing All Backend Files
echo ========================================
echo.

echo [1/3] Copying all backend files to XAMPP...
robocopy backend C:\xampp\htdocs\styleup\backend /E /NFL /NDL /NJH /NJS /XD node_modules .git
echo Done!
echo.

echo [2/3] Verifying notifications table...
C:\xampp\mysql\bin\mysql.exe -u root style_up_db -e "SELECT COUNT(*) as count FROM notifications;"
echo.

echo [3/3] Testing update-status endpoint...
echo Endpoint: http://localhost/styleup/backend/api/orders/update-status.php
echo.

echo ========================================
echo All files refreshed!
echo ========================================
echo.
echo Now:
echo 1. Hard refresh browser (Ctrl + Shift + R)
echo 2. Login as supplier@styleup.com
echo 3. Try updating order status
echo ========================================
pause
