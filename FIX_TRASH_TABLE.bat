@echo off
echo ========================================
echo Fixing Trash Table Foreign Keys
echo ========================================
echo.
echo This will fix the database constraint issue
echo that prevents supplier deletion.
echo.
php backend/fix-trash-foreign-keys.php
echo.
pause
