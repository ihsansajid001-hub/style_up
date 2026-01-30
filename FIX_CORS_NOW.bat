@echo off
color 0A
echo.
echo  ╔════════════════════════════════════════╗
echo  ║     CORS ERROR - QUICK FIX             ║
echo  ╚════════════════════════════════════════╝
echo.

echo [1/4] Copying updated backend files...
xcopy /E /I /Y /Q "backend" "C:\xampp\htdocs\styleup-api" >nul 2>&1
if %errorlevel% equ 0 (
    echo       ✓ Backend files updated
) else (
    echo       ✗ Failed to copy files
    echo.
    echo       Make sure XAMPP is installed at C:\xampp
    pause
    exit /b 1
)

echo [2/4] Restarting Apache...
net stop Apache2.4 >nul 2>&1
timeout /t 1 /nobreak >nul
net start Apache2.4 >nul 2>&1
if %errorlevel% equ 0 (
    echo       ✓ Apache restarted
) else (
    echo       ✗ Failed to restart Apache
    echo.
    echo       Please restart Apache manually from XAMPP Control Panel
    pause
    exit /b 1
)

echo [3/4] Waiting for Apache to initialize...
timeout /t 2 /nobreak >nul
echo       ✓ Ready

echo [4/4] Opening test page...
start http://localhost/styleup-api/test-cors.html
echo       ✓ Test page opened

echo.
echo  ╔════════════════════════════════════════╗
echo  ║            FIX COMPLETE!               ║
echo  ╚════════════════════════════════════════╝
echo.
echo  Next steps:
echo  1. Check the test page - all tests should pass
echo  2. Go to http://localhost:5173
echo  3. Press Ctrl+Shift+R to hard refresh
echo  4. Try accessing categories again
echo.
echo  If you still see errors, run: DIAGNOSE_CORS_ISSUE.bat
echo.
pause
