@echo off
echo ========================================
echo  FIXING TRASH/DELETE PRODUCT ISSUE
echo ========================================
echo.

echo Step 1: Testing product IDs in database...
start http://localhost/styleup/backend/test-product-ids.php
timeout /t 3 >nul

echo.
echo Step 2: Restarting Apache to apply changes...
echo Please restart Apache from XAMPP Control Panel
echo.

echo Step 3: Clear browser cache and restart frontend
echo.
echo IMPORTANT INSTRUCTIONS:
echo 1. Check the browser window that opened - it shows all product IDs
echo 2. Press Ctrl+Shift+Delete in your browser to clear cache
echo 3. Restart Apache from XAMPP Control Panel
echo 4. Run: cd frontend
echo 5. Run: npm run dev
echo.
echo The issue was:
echo - Wrong API URL (fixed to: http://localhost/styleup/backend/api)
echo - Product IDs might not match between frontend and database
echo - Added better error logging to identify the issue
echo.
pause
