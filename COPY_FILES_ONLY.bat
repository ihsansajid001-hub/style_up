@echo off
echo Copying fixed files to XAMPP...
echo.

copy /Y "backend\api\payment-method\get-all.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\get-all.php"
copy /Y "backend\api\payment-method\save.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\save.php"
copy /Y "backend\api\payment-method\delete.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\delete.php"
copy /Y "backend\api\payment-method\set-default.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\set-default.php"

echo.
echo Done! Files copied.
echo.
echo Now restart Apache from XAMPP Control Panel
echo.
pause
