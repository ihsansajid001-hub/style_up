@echo off
echo ========================================
echo Testing Image Upload Functionality
echo ========================================
echo.

REM Try common XAMPP PHP paths
if exist "C:\xampp\php\php.exe" (
    "C:\xampp\php\php.exe" backend\test-image-upload.php
    goto :end
)

if exist "C:\XAMPP\php\php.exe" (
    "C:\XAMPP\php\php.exe" backend\test-image-upload.php
    goto :end
)

if exist "%ProgramFiles%\xampp\php\php.exe" (
    "%ProgramFiles%\xampp\php\php.exe" backend\test-image-upload.php
    goto :end
)

echo ERROR: Could not find PHP executable
echo Please make sure XAMPP is installed
echo.
echo If XAMPP is installed in a different location, run:
echo "C:\path\to\xampp\php\php.exe" backend\test-image-upload.php
echo.

:end
echo.
echo ========================================
echo Test Complete
echo ========================================
pause
