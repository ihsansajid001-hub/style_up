@echo off
echo Restarting MySQL in XAMPP...
echo.

cd C:\xampp
mysql_stop.bat
timeout /t 3
mysql_start.bat

echo.
echo MySQL restarted!
echo.
pause
