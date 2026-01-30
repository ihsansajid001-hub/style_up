@echo off
echo ========================================
echo Testing Category Fix
echo ========================================
echo.
echo This will test if the CORS and column issues are fixed.
echo.

echo Step 1: Testing category endpoint directly...
echo.
curl -s -H "Authorization: Bearer test" "http://localhost/styleup-api/api/admin/categories/get-all.php"
echo.
echo.

echo Step 2: Opening categories viewer...
echo.
start http://localhost/styleup-api/backend/show-my-categories.php
echo.

echo ========================================
echo Test Complete!
echo ========================================
echo.
echo Check the output above for any errors.
echo If you see your categories, the fix worked!
echo.
echo Now refresh your admin panel and go to Categories.
echo.
pause
