@echo off
echo ========================================
echo FIXING WISHLIST TABLE
echo ========================================
echo.
echo This will recreate the wishlist table
echo with proper connections to users and products.
echo.

cd /d "%~dp0"

php backend/fix-wishlist-table.php

echo.
echo ========================================
echo Done! Press any key to exit...
pause > nul
