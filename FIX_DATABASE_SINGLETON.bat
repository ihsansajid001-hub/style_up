@echo off
echo Fixing Database singleton pattern in all PHP files...
echo.

REM Copy all fixed backend files to XAMPP
echo Copying backend files to XAMPP...
xcopy /E /Y /I backend\* C:\xampp\htdocs\styleup-api\

echo.
echo Done! All files copied to C:\xampp\htdocs\styleup-api\
echo.
pause
