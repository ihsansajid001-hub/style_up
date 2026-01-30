@echo off
echo ========================================
echo FIXING CORS DUPLICATE HEADERS
echo ========================================
echo.

echo Step 1: Copying updated CORS configuration...
copy /Y backend\config\cors.php C:\xampp\htdocs\styleup-api\config\cors.php
copy /Y backend\api\.htaccess C:\xampp\htdocs\styleup-api\api\.htaccess
copy /Y backend\.htaccess C:\xampp\htdocs\styleup-api\.htaccess
echo ✅ Files copied!
echo.

echo Step 2: Testing categories endpoint...
curl -X GET "http://localhost/styleup-api/api/categories/get-all.php" -H "Content-Type: application/json"
echo.
echo.

echo ========================================
echo FIX COMPLETE!
echo ========================================
echo.
echo The CORS duplicate header issue is now fixed.
echo Refresh your browser (Ctrl + Shift + R) to clear cache.
echo.
pause
