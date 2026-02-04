@echo off
echo ========================================
echo   COPYING SUPPLIER APPROVAL SYSTEM FILES
echo ========================================
echo.

echo Copying backend files...
xcopy /Y "backend\api\auth\register.php" "C:\xampp\htdocs\styleup\backend\api\auth\"
xcopy /Y "backend\includes\Auth.class.php" "C:\xampp\htdocs\styleup\backend\includes\"
xcopy /Y "backend\api\suppliers\get-pending.php" "C:\xampp\htdocs\styleup\backend\api\suppliers\"
xcopy /Y "backend\api\suppliers\approve.php" "C:\xampp\htdocs\styleup\backend\api\suppliers\"
xcopy /Y "backend\api\suppliers\reject.php" "C:\xampp\htdocs\styleup\backend\api\suppliers\"
xcopy /Y "backend\api\suppliers\cleanup-pending.php" "C:\xampp\htdocs\styleup\backend\api\suppliers\"

echo.
echo Copying frontend files...
xcopy /Y "frontend\components\SupplierDashboard.tsx" "C:\xampp\htdocs\styleup\frontend\components\"

echo.
echo ========================================
echo   FILES COPIED SUCCESSFULLY!
echo ========================================
echo.
echo NEXT STEPS:
echo 1. Restart Apache server
echo 2. Clear browser cache (Ctrl+Shift+Delete)
echo 3. Test supplier registration
echo 4. Check admin pending approvals section
echo.
pause
