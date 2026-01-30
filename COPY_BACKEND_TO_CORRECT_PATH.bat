@echo off
echo ========================================
echo  Copy Backend to Correct XAMPP Path
echo ========================================
echo.

echo This will copy your backend files to: C:\xampp\htdocs\styleup-api
echo.
pause

REM Create the directory if it doesn't exist
if not exist "C:\xampp\htdocs\styleup-api" (
    echo Creating directory: C:\xampp\htdocs\styleup-api
    mkdir "C:\xampp\htdocs\styleup-api"
)

echo.
echo Copying backend files...
xcopy /E /I /Y "backend\*" "C:\xampp\htdocs\styleup-api\"

echo.
echo ========================================
echo  Copy Complete!
echo ========================================
echo.
echo Your backend is now at: C:\xampp\htdocs\styleup-api
echo.
echo Test it by visiting:
echo http://localhost/styleup-api/test-connection.php
echo.
pause
