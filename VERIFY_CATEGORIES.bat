@echo off
echo ========================================
echo Verifying Categories Setup
echo ========================================
echo.
echo Opening verification page...
start http://localhost/styleup-api/verify-categories.php
echo.
echo This will show:
echo - Category table structure
echo - All categories in database
echo - Which endpoints exist
echo.
pause
