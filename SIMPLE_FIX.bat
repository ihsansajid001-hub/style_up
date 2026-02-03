@echo off
cls
echo.
echo ================================================
echo    FIXING CHECKOUT ERROR - SIMPLE VERSION
echo ================================================
echo.
echo This will copy the fixed files to XAMPP
echo.
pause
echo.

echo Copying files...
echo.
xcopy /Y "backend\api\payment-method\get-all.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\"
xcopy /Y "backend\api\payment-method\save.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\"
xcopy /Y "backend\api\payment-method\delete.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\"
xcopy /Y "backend\api\payment-method\set-default.php" "C:\xampp\htdocs\styleup\backend\api\payment-method\"

echo.
echo ================================================
echo    FILES COPIED!
echo ================================================
echo.
echo Now:
echo 1. Go to XAMPP Control Panel
echo 2. Stop Apache
echo 3. Start Apache again
echo 4. Try your checkout
echo.
echo Press any key to close...
pause >nul
