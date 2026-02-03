@echo off
echo ========================================
echo Testing Payment Method API
echo ========================================
echo.

REM Test the diagnostic script
echo Opening diagnostic in browser...
start http://localhost/styleup/backend/test-payment-method-api.php

echo.
echo Check the browser window for diagnostic results
echo.
echo If you see any errors, we'll fix them next!
echo.
pause
