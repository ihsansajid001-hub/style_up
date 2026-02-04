@echo off
color 0C
cls
echo ╔══════════════════════════════════════════════════════════════════╗
echo ║                                                                  ║
echo ║         FIX CORRUPTED/UNREAL PRODUCT DATA                        ║
echo ║                                                                  ║
echo ╚══════════════════════════════════════════════════════════════════╝
echo.

echo ⚠️  WARNING: This will delete corrupted products from database!
echo.
echo This script will:
echo  1. Find products with no valid supplier (orphaned)
echo  2. Delete orphaned products
echo  3. Clean up orphaned images
echo  4. Clean up trash entries
echo  5. Fix invalid data (negative stock, invalid prices)
echo.

pause

echo.
echo Opening cleanup tool...
start http://localhost/styleup-api/clean-corrupted-products.php
echo.
echo Check the browser window for results.
echo.
echo After cleanup completes:
echo  1. Go to admin panel
echo  2. Refresh the page
echo  3. Try deleting a product
echo  4. Should work now!
echo.

pause
