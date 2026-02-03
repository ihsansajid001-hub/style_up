@echo off
echo ========================================
echo  FIXING IMAGE ERRORS NOW
echo ========================================
echo.

cd backend
php auto-clean-images.php

echo.
echo ========================================
echo DONE! Refresh your browser now.
echo ========================================
pause
