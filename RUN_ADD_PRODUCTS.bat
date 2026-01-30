@echo off
echo ========================================
echo   ADD SAMPLE PRODUCTS - EASY METHOD
echo ========================================
echo.
echo This will add 32 realistic products:
echo - 25 APPROVED (ready to edit/delete)
echo - 5 PENDING (waiting for approval)
echo - 2 REJECTED (for testing)
echo.
echo Categories: Fashion, Accessories, Home Decor, Art, Furniture
echo.
pause
echo.
echo Step 1: Copying PHP script to XAMPP...
copy backend\add-supplier-products.php C:\xampp\htdocs\styleup\backend\add-supplier-products.php
echo.
echo Step 2: Opening in browser...
echo.
echo Please wait for browser to open...
timeout /t 2 >nul
start http://localhost/styleup/backend/add-supplier-products.php
echo.
echo ========================================
echo   INSTRUCTIONS
echo ========================================
echo.
echo 1. Browser will open automatically
echo 2. Wait for script to complete
echo 3. You'll see success message with product count
echo.
echo Then you can:
echo - Login as supplier: supplier@styleup.com / supplier123
echo - Go to Products tab
echo - Edit, update, or delete any product
echo.
echo ========================================
pause
