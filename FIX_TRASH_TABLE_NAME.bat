@echo off
echo ========================================
echo FIXING TRASH API TABLE NAME ERROR
echo ========================================
echo.

echo Copying fixed trash API file to XAMPP...
copy "backend\api\admin\trash\get-all.php" "C:\xampp\htdocs\styleup-api\api\admin\trash\get-all.php" /Y

echo.
echo ========================================
echo FIXED! Refresh your browser now.
echo ========================================
echo.
echo The trash management should now work!
echo.
pause
