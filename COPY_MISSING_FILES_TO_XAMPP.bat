@echo off
echo Copying ONLY missing files to XAMPP...
echo.

REM Copy new API files
xcopy /Y /I backend\api\payment-method\*.php C:\xampp\htdocs\styleup\backend\api\payment-method\
xcopy /Y /I backend\api\payment\*.php C:\xampp\htdocs\styleup\backend\api\payment\
xcopy /Y /I backend\api\admin\activity-logs\*.php C:\xampp\htdocs\styleup\backend\api\admin\activity-logs\
xcopy /Y /I backend\api\admin\notifications\*.php C:\xampp\htdocs\styleup\backend\api\admin\notifications\

REM Copy ActivityLogger class
xcopy /Y backend\includes\ActivityLogger.class.php C:\xampp\htdocs\styleup\backend\includes\

REM Copy updated Auth class
xcopy /Y backend\includes\Auth.class.php C:\xampp\htdocs\styleup\backend\includes\

REM Copy verification scripts
xcopy /Y backend\comprehensive-system-check.php C:\xampp\htdocs\styleup\backend\
xcopy /Y backend\check-database-structure.php C:\xampp\htdocs\styleup\backend\
xcopy /Y backend\test-all-apis.php C:\xampp\htdocs\styleup\backend\

echo.
echo Done! All missing files copied.
echo.
pause
