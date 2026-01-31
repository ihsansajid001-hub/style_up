@echo off
echo ========================================
echo Complete Supplier Delete Fix
echo ========================================
echo.
echo Clearing PHP cache and restarting Apache...
echo.

REM Stop Apache
net stop Apache2.4

REM Wait 2 seconds
timeout /t 2 /nobreak > nul

REM Start Apache
net start Apache2.4

echo.
echo ========================================
echo Apache restarted!
echo Now try deleting the supplier again.
echo ========================================
echo.
pause
