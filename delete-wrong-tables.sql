-- Delete the wrong plural tables that were created by mistake
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS order_items;

-- Verify the correct singular tables exist
SHOW TABLES LIKE 'cart_item';
SHOW TABLES LIKE 'order_item';
