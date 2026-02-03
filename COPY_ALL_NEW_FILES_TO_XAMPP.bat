@echo off
echo Copying ALL new files to XAMPP...

REM Copy ActivityLogger
xcopy /Y backend\includes\ActivityLogger.class.php C:\xampp\htdocs\styleup\backend\includes\

REM Copy updated Auth
xcopy /Y backend\includes\Auth.class.php C:\xampp\htdocs\styleup\backend\includes\

REM Copy payment-method APIs
xcopy /Y /I backend\api\payment-method\*.php C:\xampp\htdocs\styleup\backend\api\payment-method\

REM Copy payment API
xcopy /Y /I backend\api\payment\*.php C:\xampp\htdocs\styleup\backend\api\payment\

REM Copy admin notification APIs
xcopy /Y /I backend\api\admin\notifications\*.php C:\xampp\htdocs\styleup\backend\api\admin\notifications\

REM Copy admin activity-logs APIs
xcopy /Y /I backend\api\admin\activity-logs\*.php C:\xampp\htdocs\styleup\backend\api\admin\activity-logs\

REM Copy verification scripts
xcopy /Y backend\comprehensive-system-check.php C:\xampp\htdocs\styleup\backend\
xcopy /Y backend\check-database-structure.php C:\xampp\htdocs\styleup\backend\
xcopy /Y backend\test-all-apis.php C:\xampp\htdocs\styleup\backend\
xcopy /Y backend\complete-system-verification.php C:\xampp\htdocs\styleup\backend\

echo.
echo ✅ ALL FILES COPIED!
echo.
echo Now run: http://localhost/styleup/backend/test-all-apis.php
echo.
pause
