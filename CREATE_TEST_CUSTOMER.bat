@echo off
echo Creating test customer...
echo.

copy backend\create-test-customer.php C:\xampp\htdocs\styleup-api\create-test-customer.php

cd C:\xampp\htdocs\styleup-api
php create-test-customer.php

echo.
echo Done!
pause
