@echo off
echo ========================================
echo VERIFYING ADMIN LOGIN
echo ========================================
echo.
echo Step 1: Opening admin account check...
start http://localhost/styleup-api/test-admin-login-direct.php
timeout /t 3 /nobreak >nul
echo.
echo Step 2: Testing admin login endpoint...
start http://localhost/styleup-api/check-admin-accounts.php
echo.
echo ========================================
echo Check both browser tabs for results!
echo ========================================
echo.
echo If admin exists, try logging in with:
echo Email: admin1@styleup.com
echo Password: admin123
echo.
pause
