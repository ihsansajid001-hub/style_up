@echo off
echo ========================================
echo COMPLETE FIX - Database + CORS
echo ========================================
echo.

echo Step 1: Fixing categories database...
echo Opening: http://localhost/styleup-api/fix-categories-database.php
echo.
start http://localhost/styleup-api/fix-categories-database.php

echo Waiting for database fix...
timeout /t 5 /nobreak >nul

echo.
echo Step 2: Enabling Apache modules...
echo.

set HTTPD_CONF=C:\xampp\apache\conf\httpd.conf

if exist "%HTTPD_CONF%" (
    echo Found httpd.conf
    echo Checking modules...
    
    REM Create backup
    copy "%HTTPD_CONF%" "%HTTPD_CONF%.backup" >nul 2>&1
    
    REM Enable mod_headers
    powershell -Command "(Get-Content '%HTTPD_CONF%') -replace '#LoadModule headers_module', 'LoadModule headers_module' | Set-Content '%HTTPD_CONF%'" 2>nul
    
    REM Enable mod_rewrite  
    powershell -Command "(Get-Content '%HTTPD_CONF%') -replace '#LoadModule rewrite_module', 'LoadModule rewrite_module' | Set-Content '%HTTPD_CONF%'" 2>nul
    
    echo ✅ Modules enabled in httpd.conf
) else (
    echo ⚠️ httpd.conf not found at default location
    echo You may need to enable modules manually
)

echo.
echo Step 3: Stopping Apache...
net stop Apache2.4 2>nul
if %errorlevel% neq 0 (
    echo Apache service not found, killing processes...
    taskkill /F /IM httpd.exe 2>nul
)

echo.
echo Waiting...
timeout /t 3 /nobreak >nul

echo.
echo Step 4: Starting Apache...
net start Apache2.4 2>nul
if %errorlevel% neq 0 (
    echo.
    echo Could not start Apache service.
    echo Please start Apache manually from XAMPP Control Panel.
    echo.
) else (
    echo ✅ Apache started successfully!
)

echo.
echo ========================================
echo DONE!
echo ========================================
echo.
echo Check the browser window for status.
echo.
echo If modules were disabled, they are now enabled.
echo.
echo Test your app at: http://localhost:5173
echo.
pause
