@echo off
color 0A
echo ========================================
echo   Testing All Console Error Fixes
echo ========================================
echo.

echo [Step 1/5] Checking Apache Modules...
echo.
call CHECK_APACHE_MODULES.bat
echo.

echo [Step 2/5] Restarting Apache...
echo.
net stop Apache2.4 2>nul
taskkill /F /IM httpd.exe 2>nul
timeout /t 2 /nobreak >nul
net start Apache2.4 2>nul
if errorlevel 1 (
    start "" "C:\xampp\apache_start.bat"
)
echo ✓ Apache restarted
echo.

echo [Step 3/5] Testing CORS Configuration...
echo.
echo Opening CORS test page...
start http://localhost/styleup-api/test-categories-cors.php
timeout /t 2 /nobreak >nul
echo.

echo [Step 4/5] Checking API Endpoints...
echo.
curl -s http://localhost/styleup-api/api/test-cors.php >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Warning: Could not reach API endpoint
    echo    Make sure Apache is running
) else (
    echo ✓ API endpoint reachable
)
echo.

echo [Step 5/5] Opening Admin Dashboard...
echo.
start http://localhost:5173
echo.

echo ========================================
echo   Test Complete!
echo ========================================
echo.
echo What to check:
echo.
echo 1. CORS Test Page (just opened)
echo    - Should show categories data
echo    - No CORS errors
echo.
echo 2. Admin Dashboard (just opened)
echo    - Login as admin
echo    - Go to Category Management
echo    - Verify categories load
echo    - Check browser console (F12)
echo.
echo 3. Browser Console
echo    - Should see: "✅ Users loaded: 2 users"
echo    - Should see: "✅ Suppliers loaded: 1 suppliers"
echo    - Should see: "✅ Products loaded: 51 products"
echo    - Should NOT see CORS errors
echo.
echo Expected Results:
echo ✓ No CORS errors
echo ✓ Categories load successfully
echo ✓ All data displays correctly
echo ✓ No red errors in console
echo.
echo If you still see errors:
echo 1. Clear browser cache (Ctrl+Shift+Delete)
echo 2. Hard refresh (Ctrl+Shift+R)
echo 3. Check Apache error logs
echo 4. Read CONSOLE_ERRORS_FIXED.md
echo.
pause
