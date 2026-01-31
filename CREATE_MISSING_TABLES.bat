@echo off
echo ========================================
echo CREATING MISSING TABLES
echo ========================================
echo.
echo This will create the missing wishlist and activity_logs tables
echo.
pause

php backend/create-missing-tables.php

echo.
echo ========================================
echo Done! Refresh phpMyAdmin to see the new tables
echo ========================================
pause
