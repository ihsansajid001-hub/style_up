@echo off
color 0E
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║         DIAGNOSE TRASH/DELETE PRODUCT ISSUE                  ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo [1/4] Checking XAMPP folders...
echo.
if exist "C:\xampp\htdocs\styleup-api" (
    echo ✅ styleup-api folder EXISTS
) else (
    echo ❌ styleup-api folder NOT FOUND
)

if exist "C:\xampp\htdocs\styleup-api\api\admin\products\delete.php" (
    echo ✅ delete.php EXISTS
) else (
    echo ❌ delete.php NOT FOUND
)
echo.

echo [2/4] Checking frontend configuration...
echo.
findstr "VITE_API_URL" frontend\.env
echo.

echo [3/4] Opening database product viewer...
echo.
start http://localhost/styleup-api/test-product-ids.php
timeout /t 2 >nul
echo ✅ Browser opened - check the product IDs
echo.

echo [4/4] Instructions:
echo.
echo 📋 In the browser window that opened:
echo    1. Note the product IDs shown (e.g., 1, 2, 3, etc.)
echo    2. Check if products exist in database
echo.
echo 🔍 Then in your admin panel:
echo    1. Check if the same product IDs are shown
echo    2. Try deleting one of those products
echo    3. Use the EXACT product ID from database
echo.
echo 💡 If product IDs don't match:
echo    - Clear browser cache (Ctrl + Shift + Delete)
echo    - Clear localStorage (F12 console: localStorage.clear())
echo    - Restart frontend (npm run dev)
echo.

pause
