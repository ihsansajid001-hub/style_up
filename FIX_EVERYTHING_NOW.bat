@echo off
echo ========================================
echo COMPLETE FIX - Categories and CORS
echo ========================================
echo.

echo Step 1: Checking and fixing categories table...
echo Opening: http://localhost/styleup-api/check-categories-table.php
start http://localhost/styleup-api/check-categories-table.php
timeout /t 3 /nobreak >nul

echo.
echo Step 2: Testing Apache modules...
echo Opening: http://localhost/styleup-api/test-direct-cors.php
start http://localhost/styleup-api/test-direct-cors.php
timeout /t 3 /nobreak >nul

echo.
echo Step 3: Restarting Apache...
net stop Apache2.4 2>nul
taskkill /F /IM httpd.exe 2>nul
timeout /t 2 /nobreak >nul
net start Apache2.4 2>nul

echo.
echo ========================================
echo IMPORTANT: Check the browser windows!
echo ========================================
echo.
echo Window 1: Categories table status
echo Window 2: Apache modules status
echo.
echo If mod_headers is DISABLED:
echo   1. Open C:\xampp\apache\conf\httpd.conf
echo   2. Find: #LoadModule headers_module modules/mod_headers.so
echo   3. Remove the # at the start
echo   4. Save and restart Apache
echo.
echo After fixing, test at: http://localhost:5173
echo.
pause
