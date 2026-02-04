@echo off
echo Restarting Apache to load MySQL drivers...
echo.
echo Go to XAMPP Control Panel and:
echo 1. Click STOP on Apache
echo 2. Wait 2 seconds  
echo 3. Click START on Apache
echo.
echo Then press any key to test...
pause

echo Testing connection...
cd stup\backend
..\..\..\..\xampp\php\php.exe test-supplier-registration.php
cd ..\..
pause
