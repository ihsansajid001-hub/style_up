@echo off
echo ========================================
echo Testing CORS Configuration
echo ========================================
echo.

echo Opening test page in browser...
echo.
echo Test URL: http://localhost/styleup-api/test-cors-categories.php
echo.

start http://localhost/styleup-api/test-cors-categories.php

echo.
echo If you see JSON with "success": true, CORS is working!
echo.
echo Next, test from your React app at http://localhost:5173
echo.
pause
