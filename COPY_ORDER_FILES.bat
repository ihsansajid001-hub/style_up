@echo off
echo.
echo Copying order management files to XAMPP...
echo.

REM Copy order API files
xcopy /Y /I backend\api\orders\*.php C:\xampp\htdocs\styleup-api\api\orders\

REM Copy notification API files
xcopy /Y /I backend\api\notifications\*.php C:\xampp\htdocs\styleup-api\api\notifications\

echo.
echo ✅ Files copied successfully!
echo.
echo Order endpoints available at:
echo - http://localhost/styleup-api/api/orders/get-customer-orders.php
echo - http://localhost/styleup-api/api/orders/get-supplier-orders.php
echo - http://localhost/styleup-api/api/orders/create.php
echo - http://localhost/styleup-api/api/orders/update-status.php
echo.
echo Notification endpoints available at:
echo - http://localhost/styleup-api/api/notifications/get-user-notifications.php
echo - http://localhost/styleup-api/api/notifications/mark-as-read.php
echo.
pause
