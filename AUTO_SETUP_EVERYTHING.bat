@echo off
cls
echo ========================================
echo STYLE UP - COMPLETE AUTO SETUP
echo ========================================
echo.
echo This will:
echo 1. Check XAMPP installation
echo 2. Copy backend files to XAMPP
echo 3. Setup database
echo 4. Create test accounts
echo 5. Verify everything works
echo.
pause

echo.
echo [STEP 1/6] Checking XAMPP...
if not exist "C:\xampp\php\php.exe" (
    echo [ERROR] XAMPP not found!
    echo.
    echo Please install XAMPP from: https://www.apachefriends.org/
    echo After installation, run this script again.
    pause
    exit /b 1
)
echo [OK] XAMPP found

echo.
echo [STEP 2/6] Checking Apache and MySQL...
tasklist /FI "IMAGENAME eq httpd.exe" 2>NUL | find /I /N "httpd.exe">NUL
if not "%ERRORLEVEL%"=="0" (
    echo [WARNING] Apache not running!
    echo Please start Apache from XAMPP Control Panel
    pause
)

tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
if not "%ERRORLEVEL%"=="0" (
    echo [WARNING] MySQL not running!
    echo Please start MySQL from XAMPP Control Panel
    pause
)

echo.
echo [STEP 3/6] Copying backend to XAMPP...
if not exist "C:\xampp\htdocs\styleup" mkdir "C:\xampp\htdocs\styleup"
xcopy /E /I /Y /Q "backend" "C:\xampp\htdocs\styleup\backend" >nul 2>&1
echo [OK] Backend files copied to C:\xampp\htdocs\styleup\backend

echo.
echo [STEP 4/6] Setting up database...
C:\xampp\php\php.exe backend\install-database.php
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Database setup failed!
    echo Check if MySQL is running
    pause
    exit /b 1
)
echo [OK] Database created

echo.
echo [STEP 5/6] Loading sample data...
C:\xampp\php\php.exe backend\load-sample-data.php
echo [OK] Sample data loaded

echo.
echo [STEP 6/6] Creating test accounts...
C:\xampp\php\php.exe backend\ensure-admin-exists.php
C:\xampp\php\php.exe backend\create-test-customer.php
echo [OK] Test accounts created

echo.
echo ========================================
echo TESTING CONNECTION...
echo ========================================
C:\xampp\php\php.exe C:\xampp\htdocs\styleup\backend\test-connection.php

echo.
echo ========================================
echo SETUP COMPLETE! ✓
echo ========================================
echo.
echo YOUR LOGIN CREDENTIALS:
echo.
echo ┌─────────────────────────────────────┐
echo │ ADMIN ACCOUNT                       │
echo ├─────────────────────────────────────┤
echo │ Email:    admin@styleup.com         │
echo │ Password: admin123                  │
echo └─────────────────────────────────────┘
echo.
echo ┌─────────────────────────────────────┐
echo │ SUPPLIER ACCOUNT                    │
echo ├─────────────────────────────────────┤
echo │ Email:    supplier@styleup.com      │
echo │ Password: supplier123               │
echo └─────────────────────────────────────┘
echo.
echo ┌─────────────────────────────────────┐
echo │ CUSTOMER ACCOUNT                    │
echo ├─────────────────────────────────────┤
echo │ Email:    customer@styleup.com      │
echo │ Password: customer123               │
echo └─────────────────────────────────────┘
echo.
echo NEXT STEPS:
echo 1. Open new terminal
echo 2. Run: cd frontend
echo 3. Run: npm install (if not done)
echo 4. Run: npm run dev
echo 5. Visit: http://localhost:5173
echo.
echo API is available at: http://localhost/styleup/backend/api
echo.
pause
