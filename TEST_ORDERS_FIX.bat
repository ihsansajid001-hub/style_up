@echo off
echo ========================================
echo Testing Orders Fix
echo ========================================
echo.

echo Checking orders in database...
C:\xampp\mysql\bin\mysql.exe -u root style_up_db -e "SELECT order_id, order_number, customer_id, status FROM orders;"
echo.

echo Checking order items...
C:\xampp\mysql\bin\mysql.exe -u root style_up_db -e "SELECT oi.order_item_id, oi.order_id, oi.product_id, p.product_name, oi.quantity, oi.price FROM order_item oi LEFT JOIN products p ON oi.product_id = p.product_id LIMIT 5;"
echo.

echo ========================================
echo Orders are ready!
echo ========================================
echo.
echo Now refresh your browser and login as:
echo Email: customer@styleup.com
echo Password: customer123
echo.
echo Then go to Order History page
echo ========================================
pause
