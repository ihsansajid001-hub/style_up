@echo off
echo.
echo Creating customer account in database...
echo.

copy backend\create-customer-direct.php C:\xampp\htdocs\styleup-api\create-customer-direct.php

cd /d C:\xampp\htdocs\styleup-api
php create-customer-direct.php

echo.
pause
