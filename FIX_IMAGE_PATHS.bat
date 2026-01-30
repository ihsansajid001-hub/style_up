@echo off
echo ========================================
echo Fixing Image Paths in Database
echo ========================================
echo.

REM Try common XAMPP PHP paths
if exist "C:\xampp\php\php.exe" (
    "C:\xampp\php\php.exe" backend\fix-image-paths.php
    goto :end
)

if exist "C:\XAMPP\php\php.exe" (
    "C:\XAMPP\php\php.exe" backend\fix-image-paths.php
    goto :end
)

if exist "%ProgramFiles%\xampp\php\php.exe" (
    "%ProgramFiles%\xampp\php\php.exe" backend\fix-image-paths.php
    goto :end
)

echo ERROR: Could not find PHP executable
echo.
echo Alternative: Open in browser:
echo http://localhost/styleup-api/fix-image-paths.php
echo.

:end
echo.
pause
