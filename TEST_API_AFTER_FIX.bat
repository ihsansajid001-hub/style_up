@echo off
echo ========================================
echo  Test APIs After Fix
echo ========================================
echo.

echo Opening test pages in your browser...
echo.

echo 1. PHP Configuration Check
start http://localhost/styleup-api/verify-php-config.php
timeout /t 2 /nobreak >nul

echo 2. Categories API Test
start http://localhost/styleup-api/api/categories/get-all.php
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo  What to Look For:
echo ========================================
echo.
echo PHP Config page should show:
echo   - PDO MySQL Driver: Loaded
echo   - MySQLi Extension: Loaded
echo   - Database connection: successful
echo.
echo Categories API should show:
echo   - JSON response (not HTML errors)
echo   - success: true
echo   - List of categories
echo.
echo If you see HTML errors or "could not find driver":
echo   - The fix didn't work
echo   - Try running FIX_PHP_ERRORS_NOW.bat again
echo   - Or follow the manual steps in FIX_CONSOLE_ERRORS_GUIDE.md
echo.
pause
