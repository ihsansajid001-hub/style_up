@echo off
echo ========================================
echo FIXING SUPPLIER BUTTON
echo ========================================
echo.

echo Step 1: Copying updated backend files to XAMPP...
xcopy /E /I /Y backend C:\xampp\htdocs\styleup-api
echo ✅ Files copied!
echo.

echo Step 2: Checking user roles in database...
php C:\xampp\htdocs\styleup-api\check-user-roles.php
echo.

echo Step 3: Testing supplier endpoint...
curl -X GET "http://localhost/styleup-api/api/admin/suppliers/get-all.php" -H "Authorization: Bearer test" -H "Content-Type: application/json"
echo.
echo.

echo ========================================
echo FIX COMPLETE!
echo ========================================
echo.
echo Now refresh your browser and try the Supplier button again.
echo If you still see errors, check the browser console.
echo.
pause
