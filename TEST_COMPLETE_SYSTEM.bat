@echo off
echo ========================================
echo   COMPREHENSIVE SYSTEM CHECK
echo ========================================
echo.
echo Opening comprehensive system check...
echo.
echo This will check EVERY single thing:
echo   - Database connection
echo   - All 21 tables
echo   - Table structures
echo   - All API files
echo   - All backend classes
echo   - All config files
echo   - All frontend files
echo   - Database migrations
echo   - Test data
echo   - Foreign keys
echo   - Database indexes
echo.
echo ========================================
echo.

start http://localhost/styleup/backend/comprehensive-system-check.php

timeout /t 3 >nul

echo.
echo Comprehensive check opened in browser!
echo.
echo Please review the results carefully.
echo.
pause
