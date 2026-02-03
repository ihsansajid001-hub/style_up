@echo off
echo ========================================
echo Testing Dashboard Stats API
echo ========================================
echo.

REM Copy test file to XAMPP
copy "backend\test-dashboard-stats.php" "C:\xampp\htdocs\styleup\backend\test-dashboard-stats.php"

echo Test file copied to XAMPP
echo.
echo Opening test in browser...
echo.

REM Open in default browser
start http://localhost/styleup/backend/test-dashboard-stats.php

echo.
echo ========================================
echo Test opened in browser
echo ========================================
echo.
echo This will show you all the real data that will appear in your admin dashboard.
echo.
pause
