-- Create a sample address if it doesn't exist
INSERT IGNORE INTO address (address_id, user_id, address_line, city, state, postal_code, country, is_default)
VALUES (1, 3, '123 Main Street', 'New York', 'NY', '10001', 'USA', 1);

-- Create a sample order for the customer
INSERT INTO orders (order_number, order_date, total_amount, status, shipping_method, customer_id, address_id, created_at)
VALUES 
('ORD-2026-001', NOW(), 299.99, 'DELIVERED', 'Standard Shipping', 1, 1, DATE_SUB(NOW(), INTERVAL 7 DAY)),
('ORD-2026-002', NOW(), 149.50, 'SHIPPED', 'Express Shipping', 1, 1, DATE_SUB(NOW(), INTERVAL 3 DAY)),
('ORD-2026-003', NOW(), 89.99, 'PROCESSING', 'Standard Shipping', 1, 1, DATE_SUB(NOW(), INTERVAL 1 DAY));

-- Get the order IDs
SET @order1 = LAST_INSERT_ID();
SET @order2 = @order1 + 1;
SET @order3 = @order1 + 2;

-- Create order items for order 1
INSERT INTO order_item (order_id, product_id, quantity, price)
SELECT @order1, product_id, 2, price
FROM products 
WHERE product_id = 1 
LIMIT 1;

-- Create order items for order 2
INSERT INTO order_item (order_id, product_id, quantity, price)
SELECT @order2, product_id, 1, price
FROM products 
WHERE product_id = 2 
LIMIT 1;

-- Create order items for order 3
INSERT INTO order_item (order_id, product_id, quantity, price)
SELECT @order3, product_id, 1, price
FROM products 
WHERE product_id = 3 
LIMIT 1;

SELECT 'Sample orders created successfully!' as message;
