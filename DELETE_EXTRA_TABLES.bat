@echo off
echo ========================================
echo Deleting Extra Tables (cart_items, order_items)
echo ========================================
echo.

php backend/delete-extra-tables.php

echo.
echo ========================================
echo Done! Press any key to exit...
pause >nul
