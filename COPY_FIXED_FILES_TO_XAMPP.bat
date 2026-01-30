@echo off
echo ========================================
echo Copying Fixed Backend Files to XAMPP
echo ========================================
echo.

REM Copy the fixed supplier API file
echo Copying supplier get-all.php...
copy /Y "backend\api\admin\suppliers\get-all.php" "C:\xampp\htdocs\styleup-api\api\admin\suppliers\get-all.php"

REM Copy the fixed customer/users API file
echo Copying users get-all.php...
copy /Y "backend\api\admin\users\get-all.php" "C:\xampp\htdocs\styleup-api\api\admin\users\get-all.php"

echo.
echo ========================================
echo Files copied successfully!
echo ========================================
echo.
echo The following files have been updated:
echo - Supplier API (fixed table name from 'user' to 'users')
echo - Customer API (queries only customer table)
echo.
echo Please refresh your browser to see the changes.
echo.
pause
