@echo off
echo ========================================
echo FIXING PRODUCT VISIBILITY
echo ========================================
echo.
echo This will make all 56 products visible to customers
echo.

cd C:\xampp\mysql\bin
mysql -u root style_up_db < "%~dp0fix-product-approval.sql"

echo.
echo ========================================
echo DONE! All products are now APPROVED
echo ========================================
echo.
echo Now refresh your website and you should see all products!
echo.
pause
