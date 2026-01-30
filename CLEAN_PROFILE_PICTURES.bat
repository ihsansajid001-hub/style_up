@echo off
echo ========================================
echo Cleaning Invalid Profile Pictures
echo ========================================
echo.

cd /d "%~dp0"

echo Running cleanup script...
echo.

curl -s http://localhost/styleup/backend/clean-profile-pictures.php

echo.
echo ========================================
echo Cleanup Complete!
echo ========================================
echo.
echo Press any key to exit...
pause > nul
