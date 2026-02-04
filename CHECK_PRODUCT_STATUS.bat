@echo off
echo Copying file to XAMPP...
copy stup\backend\check-product-approval-status.php C:\xampp\htdocs\styleup-api\check-product-approval-status.php
echo.
echo Opening browser to check product approval status...
start http://localhost/styleup-api/check-product-approval-status.php
echo.
echo Check the browser window that just opened.
pause
