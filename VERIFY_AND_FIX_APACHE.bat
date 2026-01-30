@echo off
echo ========================================
echo Verify and Fix Apache Configuration
echo ========================================
echo.

echo Checking Apache httpd.conf...
echo.

REM Check if mod_headers and mod_rewrite are enabled
findstr /C:"LoadModule headers_module" "C:\xampp\apache\conf\httpd.conf" | findstr /V "^#" >nul
if %errorlevel% equ 0 (
    echo [OK] mod_headers is enabled
) else (
    echo [WARNING] mod_headers might be disabled
    echo You need to enable it in httpd.conf
)

findstr /C:"LoadModule rewrite_module" "C:\xampp\apache\conf\httpd.conf" | findstr /V "^#" >nul
if %errorlevel% equ 0 (
    echo [OK] mod_rewrite is enabled
) else (
    echo [WARNING] mod_rewrite might be disabled
    echo You need to enable it in httpd.conf
)

echo.
echo Checking if .htaccess is allowed...
findstr /C:"AllowOverride All" "C:\xampp\apache\conf\httpd.conf" >nul
if %errorlevel% equ 0 (
    echo [OK] AllowOverride is set to All
) else (
    echo [WARNING] AllowOverride might not be set to All
    echo You need to set it in httpd.conf
)

echo.
echo ========================================
echo If you see warnings above, run this:
echo.
echo 1. Open C:\xampp\apache\conf\httpd.conf
echo 2. Find and uncomment these lines (remove #):
echo    LoadModule headers_module modules/mod_headers.so
echo    LoadModule rewrite_module modules/mod_rewrite.so
echo 3. Find "AllowOverride None" and change to "AllowOverride All"
echo 4. Save and restart Apache
echo ========================================
pause
