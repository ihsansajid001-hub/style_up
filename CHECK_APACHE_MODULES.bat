@echo off
echo ========================================
echo   Checking Apache Modules
echo ========================================
echo.

set HTTPD_CONF=C:\xampp\apache\conf\httpd.conf

if not exist "%HTTPD_CONF%" (
    echo ERROR: httpd.conf not found at %HTTPD_CONF%
    echo Please update the path in this script
    pause
    exit /b 1
)

echo Checking required modules...
echo.

echo [1] headers_module:
findstr /C:"LoadModule headers_module" "%HTTPD_CONF%" | findstr /V "^#"
if errorlevel 1 (
    echo    ❌ NOT ENABLED - Need to uncomment in httpd.conf
) else (
    echo    ✓ ENABLED
)

echo.
echo [2] rewrite_module:
findstr /C:"LoadModule rewrite_module" "%HTTPD_CONF%" | findstr /V "^#"
if errorlevel 1 (
    echo    ❌ NOT ENABLED - Need to uncomment in httpd.conf
) else (
    echo    ✓ ENABLED
)

echo.
echo ========================================
echo   Module Check Complete
echo ========================================
echo.
echo If any modules are disabled:
echo 1. Open: %HTTPD_CONF%
echo 2. Find the LoadModule line
echo 3. Remove the # at the start
echo 4. Save and restart Apache
echo.
pause
