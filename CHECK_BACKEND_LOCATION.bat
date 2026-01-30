@echo off
echo Checking backend location...
echo.

echo === Checking C:\xampp\htdocs\styleup ===
if exist "C:\xampp\htdocs\styleup" (
    echo Directory EXISTS
    dir "C:\xampp\htdocs\styleup" /B
) else (
    echo Directory DOES NOT EXIST
)

echo.
echo === Checking C:\xampp\htdocs\styleup\backend ===
if exist "C:\xampp\htdocs\styleup\backend" (
    echo Directory EXISTS
    dir "C:\xampp\htdocs\styleup\backend" /B
) else (
    echo Directory DOES NOT EXIST
)

echo.
echo === Checking C:\xampp\htdocs\styleup\backend\api\categories ===
if exist "C:\xampp\htdocs\styleup\backend\api\categories" (
    echo Directory EXISTS
    dir "C:\xampp\htdocs\styleup\backend\api\categories" /B
) else (
    echo Directory DOES NOT EXIST
)

echo.
echo === Testing URL directly ===
curl -I http://localhost/styleup/backend/api/categories/get-all.php

pause
