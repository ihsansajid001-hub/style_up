@echo off
echo ========================================
echo MANUAL SETUP - REAL NOTIFICATIONS
echo ========================================
echo.
echo Since MySQL command is not in PATH, follow these steps:
echo.
echo STEP 1: Update Database Table
echo ========================================
echo 1. Open phpMyAdmin: http://localhost/phpmyadmin
echo 2. Click on "styleup_db" database on the left
echo 3. Click "SQL" tab at the top
echo 4. Open file: update-notifications-table.sql
echo 5. Copy ALL the SQL code
echo 6. Paste it into the SQL box in phpMyAdmin
echo 7. Click "Go" button
echo 8. You should see "Notifications table updated successfully!"
echo.
pause
echo.

echo STEP 2: Copy API Files
echo ========================================
echo.

cd /d "%~dp0"

echo Creating notifications folder...
if not exist "C:\xampp\htdocs\styleup-api\api\notifications" (
    mkdir "C:\xampp\htdocs\styleup-api\api\notifications"
)

echo Copying new notification API files...
copy /Y "backend\api\notifications\get-supplier-notifications.php" "C:\xampp\htdocs\styleup-api\api\notifications\"
copy /Y "backend\api\notifications\mark-as-read.php" "C:\xampp\htdocs\styleup-api\api\notifications\"
copy /Y "backend\api\notifications\mark-all-as-read.php" "C:\xampp\htdocs\styleup-api\api\notifications\"
copy /Y "backend\api\notifications\get-user-notifications.php" "C:\xampp\htdocs\styleup-api\api\notifications\"

echo.
echo Updating existing API files...
copy /Y "backend\api\admin\suppliers\update.php" "C:\xampp\htdocs\styleup-api\api\admin\suppliers\"
copy /Y "backend\api\admin\products\approve.php" "C:\xampp\htdocs\styleup-api\api\admin\products\"
copy /Y "backend\api\orders\create.php" "C:\xampp\htdocs\styleup-api\api\orders\"

echo.
echo SUCCESS: All API files copied!
echo.

echo STEP 3: Restart Apache
echo ========================================
echo 1. Open XAMPP Control Panel
echo 2. Click "Stop" for Apache
echo 3. Wait 2 seconds
echo 4. Click "Start" for Apache
echo.
pause
echo.

echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo Now test it:
echo 1. Login as admin
echo 2. Go to Suppliers section
echo 3. Approve a pending supplier
echo 4. Login as that supplier
echo 5. Check the bell icon - you'll see the approval notification!
echo.
echo No more fake notifications!
echo.
pause
