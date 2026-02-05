@echo off
echo Fixing CORS for port 5175...
copy "backend\.htaccess" "C:\xampp\htdocs\styleup-api\.htaccess" /Y
echo.
echo Restarting Apache...
net stop Apache2.4
timeout /t 2 /nobreak >nul
net start Apache2.4
echo.
echo DONE! Refresh browser now (F5)
pause
