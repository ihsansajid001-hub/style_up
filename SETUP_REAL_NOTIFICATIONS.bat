@echo off
echo ========================================
echo SETTING UP REAL NOTIFICATIONS SYSTEM
echo ========================================
echo.
echo This will:
echo 1. Update notifications table structure
echo 2. Copy new API files to XAMPP
echo 3. Update existing API files
echo.
pause

cd /d "%~dp0"

echo.
echo [1/3] Updating notifications table...
echo ========================================
"C:\xampp\mysql\bin\mysql.exe" -u root styleup_db < update-notifications-table.sql

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to update database table
    echo.
    echo If MySQL is not at C:\xampp\mysql\bin\mysql.exe
    echo Please update the notifications table manually:
    echo 1. Open phpMyAdmin (http://localhost/phpmyadmin)
    echo 2. Select styleup_db database
    echo 3. Go to SQL tab
    echo 4. Copy and paste contents of update-notifications-table.sql
    echo 5. Click Go
    echo.
    echo Then run this script again
    pause
    exit /b 1
)

echo SUCCESS: Database table updated
echo.

echo [2/3] Copying new notification API files...
echo ========================================

if not exist "C:\xampp\htdocs\styleup-api\api\notifications" (
    mkdir "C:\xampp\htdocs\styleup-api\api\notifications"
)

copy /Y "backend\api\notifications\get-supplier-notifications.php" "C:\xampp\htdocs\styleup-api\api\notifications\"
copy /Y "backend\api\notifications\mark-as-read.php" "C:\xampp\htdocs\styleup-api\api\notifications\"
copy /Y "backend\api\notifications\mark-all-as-read.php" "C:\xampp\htdocs\styleup-api\api\notifications\"
copy /Y "backend\api\notifications\get-user-notifications.php" "C:\xampp\htdocs\styleup-api\api\notifications\"

echo SUCCESS: New API files copied
echo.

echo [3/3] Updating existing API files...
echo ========================================

copy /Y "backend\api\admin\suppliers\update.php" "C:\xampp\htdocs\styleup-api\api\admin\suppliers\"
copy /Y "backend\api\admin\products\approve.php" "C:\xampp\htdocs\styleup-api\api\admin\products\"
copy /Y "backend\api\orders\create.php" "C:\xampp\htdocs\styleup-api\api\orders\"

echo SUCCESS: API files updated
echo.

echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo Next steps:
echo 1. Restart Apache in XAMPP Control Panel
echo 2. Login as admin
echo 3. Approve a pending supplier
echo 4. Login as that supplier
echo 5. Check notifications bell - you'll see the approval!
echo.
echo No more fake notifications - only REAL ones!
echo.
pause
