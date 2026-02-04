@echo off
echo ========================================
echo FIX PHP MySQL Driver Issue
echo ========================================
echo.
echo The issue is that PHP cannot connect to MySQL because
echo the PDO MySQL driver is not enabled.
echo.
echo XAMPP PHP should have this enabled by default.
echo Let's check your XAMPP PHP configuration...
echo.
pause

echo Checking XAMPP PHP modules...
C:\xampp\php\php.exe -m | findstr -i mysql
echo.

echo Opening XAMPP php.ini file...
echo.
echo Please find these lines and make sure they are UNCOMMENTED (remove the ; at the start):
echo.
echo   extension=pdo_mysql
echo   extension=mysqli
echo.
echo If they have a semicolon (;) at the start, remove it and save the file.
echo.
pause

notepad C:\xampp\php\php.ini

echo.
echo After saving php.ini, restart Apache from XAMPP Control Panel
echo.
pause

echo Testing PHP MySQL connection...
C:\xampp\php\php.exe stup\backend\test-supplier-registration.php
echo.
pause
