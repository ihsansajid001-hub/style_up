@echo off
echo ========================================
echo RESTARTING APACHE AND TESTING
echo ========================================
echo.

echo Step 1: Stopping Apache...
net stop Apache2.4
timeout /t 2 /nobreak >nul
echo.

echo Step 2: Starting Apache...
net start Apache2.4
timeout /t 2 /nobreak >nul
echo.

echo Step 3: Testing categories endpoint...
curl -X GET "http://localhost/styleup-api/api/categories/get-all.php" -H "Content-Type: application/json"
echo.
echo.

echo Step 4: Checking response headers...
curl -I "http://localhost/styleup-api/api/categories/get-all.php"
echo.
echo.

echo ========================================
echo COMPLETE!
echo ========================================
echo.
echo If you see "Access-Control-Allow-Origin: *" only ONCE above,
echo the fix is working correctly!
echo.
echo Now refresh your browser with Ctrl + Shift + R
echo.
pause
