@echo off
echo ========================================
echo Copying Dashboard API to XAMPP
echo ========================================
echo.

REM Copy the new dashboard stats API
copy "backend\api\admin\dashboard-stats.php" "C:\xampp\htdocs\styleup\backend\api\admin\dashboard-stats.php"

echo.
echo ========================================
echo Dashboard API copied successfully!
echo ========================================
echo.
echo The admin dashboard will now show real-time data from your database.
echo.
echo To test:
echo 1. Make sure Apache and MySQL are running in XAMPP
echo 2. Open your admin dashboard
echo 3. The overview page will now display real data
echo.
pause
