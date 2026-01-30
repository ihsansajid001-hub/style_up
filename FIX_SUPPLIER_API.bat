@echo off
echo Copying fixed supplier API to XAMPP...
copy /Y backend\api\admin\suppliers\get-all.php C:\xampp\htdocs\styleup-api\api\admin\suppliers\get-all.php
echo.
echo Done! Refresh your browser.
pause
