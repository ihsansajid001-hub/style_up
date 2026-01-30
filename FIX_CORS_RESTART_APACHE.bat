@echo off
echo ========================================
echo CORS FIX - RESTART APACHE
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
echo Step 3: Testing CORS...
echo Opening test URL in browser...
start http://localhost/styleup-api/test-cors-simple.php

echo.
echo ========================================
echo Apache restarted!
echo ========================================
echo.
echo If the test page shows "CORS is working!", then:
echo 1. Go back to your frontend (http://localhost:5173)
echo 2. Refresh the page
echo 3. Try accessing categories again
echo.
echo If you still see CORS errors:
echo 1. Check if mod_headers is enabled in Apache
echo 2. Make sure .htaccess is being read
echo.
pause
