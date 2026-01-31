@echo off
echo ========================================
echo  RESTARTING APACHE FOR WISHLIST FIX
echo ========================================
echo.
echo This will restart Apache to apply .htaccess changes
echo.
pause

echo.
echo Stopping Apache...
net stop Apache2.4
timeout /t 2 >nul

echo.
echo Starting Apache...
net start Apache2.4

echo.
echo ========================================
echo  APACHE RESTARTED!
echo ========================================
echo.
echo Now try adding items to wishlist again.
echo.
pause
