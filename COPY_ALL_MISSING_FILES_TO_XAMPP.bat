@echo off
echo Copying ALL missing files to XAMPP...

REM Create directories
mkdir "C:\xampp\htdocs\styleup\backend\api\payment-method" 2>nul
mkdir "C:\xampp\htdocs\styleup\backend\api\payment" 2>nul
mkdir "C:\xampp\htdocs\styleup\backend\api\admin\activity-logs" 2>nul
mkdir "C:\xampp\htdocs\styleup\backend\api\admin\notifications" 2>nul

REM Copy payment-method APIs
copy /Y "backend\api\payment-method\*.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\"

REM Copy payment APIs
copy /Y "backend\api\payment\*.php" "C:\xampp\htdocs\styleup\backend\api\payment\"

REM Copy activity logs APIs
copy /Y "backend\api\admin\activity-logs\*.php" "C:\xampp\htdocs\styleup\backend\api\admin\activity-logs\"

REM Copy notification APIs
copy /Y "backend\api\admin\notifications\*.php" "C:\xampp\htdocs\styleup\backend\api\admin\notifications\"

REM Copy ActivityLogger class
copy /Y "backend\includes\ActivityLogger.class.php" "C:\xampp\htdocs\styleup\backend\includes\"

REM Copy updated Auth class
copy /Y "backend\includes\Auth.class.php" "C:\xampp\htdocs\styleup\backend\includes\"

REM Copy verification scripts
copy /Y "backend\comprehensive-system-check.php" "C:\xampp\htdocs\styleup\backend\"
copy /Y "backend\check-database-structure.php" "C:\xampp\htdocs\styleup\backend\"
copy /Y "backend\test-all-apis.php" "C:\xampp\htdocs\styleup\backend\"

echo.
echo ✅ ALL FILES COPIED!
echo.
echo Now run: http://localhost/styleup/backend/comprehensive-system-check.php
echo.
pause
