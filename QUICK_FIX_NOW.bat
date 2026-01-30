@echo off
echo ========================================
echo QUICK FIX: Copy Backend and Restart Apache
echo ========================================
echo.

REM Step 1: Copy backend to XAMPP
echo [1/3] Copying backend to C:\xampp\htdocs\styleup\...
if not exist "C:\xampp\htdocs\styleup" mkdir "C:\xampp\htdocs\styleup"
xcopy /E /I /Y "backend" "C:\xampp\htdocs\styleup\backend"
echo Backend copied successfully!
echo.

REM Step 2: Restart Apache
echo [2/3] Restarting Apache...
net stop Apache2.4 2>nul
timeout /t 2 /nobreak >nul
net start Apache2.4
echo Apache restarted!
echo.

REM Step 3: Test the endpoint
echo [3/3] Testing categories endpoint...
curl -X GET "http://localhost/styleup/backend/api/categories/get-all.php" -H "Origin: http://localhost:5173"
echo.
echo.

echo ========================================
echo DONE! Now refresh your browser at http://localhost:5173
echo ========================================
pause
