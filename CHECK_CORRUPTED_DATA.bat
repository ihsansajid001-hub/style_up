@echo off
echo ========================================
echo  Checking for Corrupted/Unreal Data
echo ========================================
echo.
echo Opening data checker in browser...
start http://localhost/styleup-api/check-real-products.php
echo.
echo This will show:
echo - All products in database
echo - Orphaned products (no valid supplier)
echo - Products with corrupted data
echo - Products in trash
echo.
echo Check the browser window for results.
echo.
pause
