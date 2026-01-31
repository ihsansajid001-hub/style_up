@echo off
echo ========================================
echo Fixing Supplier Delete Issue
echo ========================================
echo.
echo This will fix the database foreign key constraint issue
echo.
php backend/fix-supplier-delete.php
echo.
echo ========================================
echo Fix Complete!
echo ========================================
echo.
pause
