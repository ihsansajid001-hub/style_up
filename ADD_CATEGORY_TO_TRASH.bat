@echo off
echo ========================================
echo Adding Category Support to Trash Table
echo ========================================
echo.
echo This will add category_id column to trash table
echo so categories can be soft deleted.
echo.
pause

echo.
echo Running SQL update...
echo.

mysql -u root style_up_db < backend\database\add-category-to-trash.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS! Category support added!
    echo ========================================
    echo.
    echo Your trash table now supports categories!
    echo Categories can now be soft deleted and restored.
    echo.
) else (
    echo.
    echo ========================================
    echo ERROR!
    echo ========================================
    echo.
    echo If you see "Access denied" error:
    echo 1. Open phpMyAdmin: http://localhost/phpmyadmin
    echo 2. Click "styleup_db" on left
    echo 3. Click "SQL" tab at top
    echo 4. Copy and paste this:
    echo.
    echo ALTER TABLE trash 
    echo ADD COLUMN IF NOT EXISTS category_id INT NULL AFTER product_id,
    echo ADD FOREIGN KEY IF NOT EXISTS (category_id) REFERENCES category(category_id) ON DELETE SET NULL,
    echo ADD INDEX IF NOT EXISTS idx_category_id (category_id);
    echo.
    echo 5. Click "Go" button
    echo.
)

pause
