@echo off
echo ========================================
echo  Clean Corrupted Product Images
echo ========================================
echo.
echo This will remove any corrupted or invalid product images from the database.
echo.
pause

cd backend
php clean-corrupted-images.php

echo.
echo ========================================
echo Done! Check the output above.
echo ========================================
pause
