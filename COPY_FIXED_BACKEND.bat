@echo off
echo Copying fixed backend files to XAMPP...
xcopy /E /I /Y backend C:\xampp\htdocs\styleup-api
echo.
echo Done! Now opening the fix script...
start http://localhost/styleup-api/fix-registration-tables.php
pause
