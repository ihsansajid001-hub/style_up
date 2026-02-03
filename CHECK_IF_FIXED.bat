@echo off
echo.
echo ========================================
echo   CHECKING IF FIX IS APPLIED
echo ========================================
echo.
echo Opening verification page...
echo.
start http://localhost/styleup/backend/verify-fix-applied.php
echo.
echo Check the browser window to see if the fix is applied.
echo.
echo If it says "FIX NOT APPLIED YET":
echo   Run COPY_FILES_ONLY.bat first!
echo.
echo If it says "ALL FILES ARE FIXED":
echo   Your checkout should work now!
echo.
pause
