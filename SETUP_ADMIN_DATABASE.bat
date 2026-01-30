@echo off
echo ================================================
echo SETUP ADMIN FEATURES DATABASE
echo ================================================
echo.
echo This script will:
echo 1. Create/verify all necessary tables
echo 2. Add default categories
echo 3. Create test pending supplier
echo 4. Create test pending product
echo 5. Verify admin account
echo.
echo Make sure MySQL is running!
echo.
pause

echo.
echo Running SQL setup script...
echo.

mysql -u root -p styleup_db < backend/database/setup-admin-features.sql

echo.
echo ================================================
echo Database setup complete!
echo ================================================
echo.
echo Next step: Run TEST_ADMIN_FEATURES.bat to verify
echo.
pause
