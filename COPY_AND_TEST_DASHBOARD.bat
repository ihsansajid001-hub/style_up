@echo off
echo ========================================
echo Copying Dashboard Files to XAMPP
echo ========================================
echo.

REM Copy the API file
copy "backend\api\admin\dashboard-stats.php" "C:\xampp\htdocs\styleup\backend\api\admin\dashboard-stats.php"
echo ✓ API file copied

REM Copy the test file
copy "backend\test-dashboard-stats.php" "C:\xampp\htdocs\styleup\backend\test-dashboard-stats.php"
echo ✓ Test file copied

echo.
echo ========================================
echo Files copied! Opening test...
echo ========================================
echo.

REM Open test in browser
start http://localhost/styleup/backend/test-dashboard-stats.php

echo Test opened in browser!
echo.
echo If the test passes, your admin dashboard will show REAL DATA!
echo.
pause
