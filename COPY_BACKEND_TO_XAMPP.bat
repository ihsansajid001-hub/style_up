@echo off
echo ========================================
echo Copying Backend to XAMPP
echo ========================================
echo.

REM Copy backend folder to XAMPP htdocs
xcopy /E /I /Y backend C:\xampp\htdocs\styleup-api

echo.
echo ========================================
echo Backend copied successfully!
echo ========================================
echo.
echo Now test the connection:
echo http://localhost/styleup-api/check-database.php
echo.
pause
