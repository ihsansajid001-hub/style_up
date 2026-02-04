@echo off
echo ========================================
echo    FIX REGISTRATION ISSUE
echo ========================================
echo.
echo This will fix the registration 500 error by:
echo 1. Creating missing activity_logs table
echo 2. Creating missing notifications table
echo 3. Verifying cart table
echo 4. Testing registration
echo.
echo Opening fix script in browser...
start http://localhost/styleup-api/fix-registration-tables.php
echo.
echo Check your browser for results.
echo After the fix completes, try registering again!
echo.
pause
