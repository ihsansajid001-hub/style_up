@echo off
echo ========================================
echo COPYING VERIFICATION FILES TO XAMPP
echo ========================================
echo.

echo Copying verification files...
copy "backend\verify-all-tables.php" "C:\xampp\htdocs\styleup-api\verify-all-tables.php"
copy "backend\verify-all-tables-report.php" "C:\xampp\htdocs\styleup-api\verify-all-tables-report.php"

echo.
echo ========================================
echo Files copied successfully!
echo ========================================
echo.
echo Now opening verification report...
echo.

start http://localhost/styleup-api/verify-all-tables-report.php

echo.
pause
