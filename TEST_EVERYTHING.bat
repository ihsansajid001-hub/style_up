@echo off
echo ========================================
echo Testing Complete Setup
echo ========================================
echo.

echo [1/3] Testing Backend API...
curl -s http://localhost/styleup/backend/api/categories/get-all.php
echo.
echo.

echo [2/3] Testing CORS Headers...
curl -I -H "Origin: http://localhost:5173" http://localhost/styleup/backend/api/categories/get-all.php 2>nul | findstr "Access-Control"
echo.

echo [3/3] Testing from Frontend Origin...
curl -X GET -H "Origin: http://localhost:5173" -H "Accept: application/json" http://localhost/styleup/backend/api/categories/get-all.php
echo.
echo.

echo ========================================
echo All tests complete!
echo ========================================
echo.
echo If you see categories data above, everything is working!
echo.
echo Now:
echo 1. Make sure your frontend dev server is running (npm run dev)
echo 2. Refresh your browser at http://localhost:5173
echo 3. The CORS error should be gone!
echo ========================================
pause
