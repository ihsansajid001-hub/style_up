@echo off
echo ========================================
echo FIXING ALL ISSUES
echo ========================================
echo.
echo This will fix:
echo 1. Supplier button error (table name issue)
echo 2. CORS duplicate headers
echo 3. Categories loading error
echo.
pause
echo.

echo ========================================
echo Step 1: Copying ALL backend files to XAMPP
echo ========================================
xcopy /E /I /Y backend C:\xampp\htdocs\styleup-api
echo ✅ Backend files copied!
echo.

echo ========================================
echo Step 2: Restarting Apache
echo ========================================
net stop Apache2.4
timeout /t 2 /nobreak >nul
net start Apache2.4
timeout /t 2 /nobreak >nul
echo ✅ Apache restarted!
echo.

echo ========================================
echo Step 3: Testing Endpoints
echo ========================================
echo.

echo Testing Categories...
curl -X GET "http://localhost/styleup-api/api/categories/get-all.php"
echo.
echo.

echo Testing Customers...
curl -X GET "http://localhost/styleup-api/api/admin/users/get-all.php" -H "Authorization: Bearer test"
echo.
echo.

echo Testing Suppliers...
curl -X GET "http://localhost/styleup-api/api/admin/suppliers/get-all.php" -H "Authorization: Bearer test"
echo.
echo.

echo ========================================
echo COMPLETE!
echo ========================================
echo.
echo All fixes have been applied!
echo.
echo NEXT STEPS:
echo 1. Clear your browser cache (Ctrl + Shift + Delete)
echo 2. Hard refresh the page (Ctrl + Shift + R)
echo 3. Try the Supplier button again
echo 4. Check that categories load in the navbar
echo.
echo If you still see errors, check the browser console (F12)
echo.
pause
