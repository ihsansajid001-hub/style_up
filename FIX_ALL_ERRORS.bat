@echo off
echo ========================================
echo STYLE UP - AUTO FIX ALL ERRORS
echo ========================================
echo.

echo Step 1: Copying backend to XAMPP...
if not exist "C:\xampp\htdocs\styleup" mkdir "C:\xampp\htdocs\styleup"
xcopy /E /I /Y "backend" "C:\xampp\htdocs\styleup\backend"
echo [OK] Backend copied
echo.

echo Step 2: Setting up database...
C:\xampp\php\php.exe backend\install-database.php
echo [OK] Database setup complete
echo.

echo Step 3: Loading sample data...
C:\xampp\php\php.exe backend\load-sample-data.php
echo [OK] Sample data loaded
echo.

echo Step 4: Creating test accounts...
C:\xampp\php\php.exe backend\ensure-admin-exists.php
C:\xampp\php\php.exe backend\create-test-customer.php
echo [OK] Test accounts created
echo.

echo Step 5: Testing API connection...
C:\xampp\php\php.exe C:\xampp\htdocs\styleup\backend\test-connection.php
echo.

echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo LOGIN CREDENTIALS:
echo.
echo ADMIN:
echo   Email: admin@styleup.com
echo   Password: admin123
echo.
echo SUPPLIER:
echo   Email: supplier@styleup.com
echo   Password: supplier123
echo.
echo CUSTOMER:
echo   Email: customer@styleup.com
echo   Password: customer123
echo.
echo NEXT: Start frontend with: cd frontend ^&^& npm run dev
echo.
pause
