@echo off
echo Copying missing API files to XAMPP...

copy backend\api\cart\add.php C:\xampp\htdocs\styleup\backend\api\cart\
copy backend\api\cart\get.php C:\xampp\htdocs\styleup\backend\api\cart\
copy backend\api\wishlist\get.php C:\xampp\htdocs\styleup\backend\api\wishlist\
copy backend\api\orders\get-all.php C:\xampp\htdocs\styleup\backend\api\orders\

echo.
echo DONE! Now run the database fix:
echo http://localhost/styleup/backend/fix-missing-tables.php
echo.
pause
