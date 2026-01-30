-- ========================================
-- Create Customers, Suppliers & Orders
-- ========================================
-- This script creates:
-- - 3 Suppliers with products
-- - 3 Customers
-- - 3 Orders (Cancelled, Completed, Pending)
-- ========================================

USE styleup_db;

-- ========================================
-- STEP 1: Create Supplier Users
-- ========================================

-- Supplier 1
INSERT INTO users (email, password, role, status, created_at) 
VALUES ('supplier1@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'supplier', 'active', NOW())
ON DUPLICATE KEY UPDATE user_id=LAST_INSERT_ID(user_id);
SET @supplier1_user_id = LAST_INSERT_ID();

INSERT INTO supplier (user_id, business_name, contact, approval_status, total_products, total_earnings, created_at) 
VALUES (@supplier1_user_id, 'Fashion House Co.', '+1-555-0101', 'approved', 0, 0.00, NOW())
ON DUPLICATE KEY UPDATE supplier_id=LAST_INSERT_ID(supplier_id);
SET @supplier1_id = LAST_INSERT_ID();

-- Supplier 2
INSERT INTO users (email, password, role, status, created_at) 
VALUES ('supplier2@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'supplier', 'active', NOW())
ON DUPLICATE KEY UPDATE user_id=LAST_INSERT_ID(user_id);
SET @supplier2_user_id = LAST_INSERT_ID();

INSERT INTO supplier (user_id, business_name, contact, approval_status, total_products, total_earnings, created_at) 
VALUES (@supplier2_user_id, 'Elegant Designs Ltd.', '+1-555-0102', 'approved', 0, 0.00, NOW())
ON DUPLICATE KEY UPDATE supplier_id=LAST_INSERT_ID(supplier_id);
SET @supplier2_id = LAST_INSERT_ID();

-- Supplier 3
INSERT INTO users (email, password, role, status, created_at) 
VALUES ('supplier3@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'supplier', 'active', NOW())
ON DUPLICATE KEY UPDATE user_id=LAST_INSERT_ID(user_id);
SET @supplier3_user_id = LAST_INSERT_ID();

INSERT INTO supplier (user_id, business_name, contact, approval_status, total_products, total_earnings, created_at) 
VALUES (@supplier3_user_id, 'Style Masters Inc.', '+1-555-0103', 'approved', 0, 0.00, NOW())
ON DUPLICATE KEY UPDATE supplier_id=LAST_INSERT_ID(supplier_id);
SET @supplier3_id = LAST_INSERT_ID();

-- ========================================
-- STEP 2: Create Products for Each Supplier
-- ========================================

-- Product from Supplier 1
INSERT INTO products (supplier_id, name, description, price, stock_quantity, category_id, status, approval_status, created_at) 
VALUES (@supplier1_id, 'Elegant Evening Dress', 'Beautiful evening dress perfect for special occasions', 50.00, 100, 1, 'active', 'approved', NOW());
SET @product1_id = LAST_INSERT_ID();

-- Product from Supplier 2
INSERT INTO products (supplier_id, name, description, price, stock_quantity, category_id, status, approval_status, created_at) 
VALUES (@supplier2_id, 'Designer Handbag Collection', 'Premium leather handbag with modern design', 75.00, 100, 1, 'active', 'approved', NOW());
SET @product2_id = LAST_INSERT_ID();

-- Product from Supplier 3
INSERT INTO products (supplier_id, name, description, price, stock_quantity, category_id, status, approval_status, created_at) 
VALUES (@supplier3_id, 'Luxury Watch Set', 'Elegant timepiece with premium materials', 100.00, 100, 1, 'active', 'approved', NOW());
SET @product3_id = LAST_INSERT_ID();

-- ========================================
-- STEP 3: Create Customer Users
-- ========================================

-- Customer 1 (Will cancel order)
INSERT INTO users (email, password, first_name, last_name, phone, role, status, created_at) 
VALUES ('customer1@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Doe', '+1-555-1001', 'customer', 'active', NOW())
ON DUPLICATE KEY UPDATE user_id=LAST_INSERT_ID(user_id);
SET @customer1_id = LAST_INSERT_ID();

-- Customer 2 (Will complete order)
INSERT INTO users (email, password, first_name, last_name, phone, role, status, created_at) 
VALUES ('customer2@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane', 'Smith', '+1-555-1002', 'customer', 'active', NOW())
ON DUPLICATE KEY UPDATE user_id=LAST_INSERT_ID(user_id);
SET @customer2_id = LAST_INSERT_ID();

-- Customer 3 (Will have pending order)
INSERT INTO users (email, password, first_name, last_name, phone, role, status, created_at) 
VALUES ('customer3@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mike', 'Johnson', '+1-555-1003', 'customer', 'active', NOW())
ON DUPLICATE KEY UPDATE user_id=LAST_INSERT_ID(user_id);
SET @customer3_id = LAST_INSERT_ID();

-- ========================================
-- STEP 4: Create Orders
-- ========================================

-- Order 1: CANCELLED (Customer 1 from Supplier 1)
INSERT INTO `order` (user_id, total_amount, status, payment_status, shipping_address, created_at, updated_at) 
VALUES (@customer1_id, 100.00, 'cancelled', 'refunded', '123 Main St, New York, NY 10001', NOW(), NOW());
SET @order1_id = LAST_INSERT_ID();

INSERT INTO order_item (order_id, product_id, supplier_id, quantity, price, subtotal) 
VALUES (@order1_id, @product1_id, @supplier1_id, 2, 50.00, 100.00);

-- Order 2: DELIVERED/COMPLETED (Customer 2 from Supplier 2)
INSERT INTO `order` (user_id, total_amount, status, payment_status, shipping_address, created_at, updated_at) 
VALUES (@customer2_id, 150.00, 'delivered', 'paid', '456 Oak Ave, Los Angeles, CA 90001', NOW(), NOW());
SET @order2_id = LAST_INSERT_ID();

INSERT INTO order_item (order_id, product_id, supplier_id, quantity, price, subtotal) 
VALUES (@order2_id, @product2_id, @supplier2_id, 2, 75.00, 150.00);

-- Order 3: PENDING (Customer 3 from Supplier 3)
INSERT INTO `order` (user_id, total_amount, status, payment_status, shipping_address, created_at, updated_at) 
VALUES (@customer3_id, 200.00, 'pending', 'paid', '789 Pine Rd, Chicago, IL 60601', NOW(), NOW());
SET @order3_id = LAST_INSERT_ID();

INSERT INTO order_item (order_id, product_id, supplier_id, quantity, price, subtotal) 
VALUES (@order3_id, @product3_id, @supplier3_id, 2, 100.00, 200.00);

-- ========================================
-- VERIFICATION QUERIES
-- ========================================

SELECT '========================================' AS '';
SELECT 'DATA CREATION COMPLETE!' AS '';
SELECT '========================================' AS '';

SELECT '' AS '';
SELECT 'SUPPLIERS CREATED:' AS '';
SELECT business_name, contact, approval_status FROM supplier WHERE supplier_id IN (@supplier1_id, @supplier2_id, @supplier3_id);

SELECT '' AS '';
SELECT 'PRODUCTS CREATED:' AS '';
SELECT p.name, p.price, s.business_name AS supplier 
FROM products p 
JOIN supplier s ON p.supplier_id = s.supplier_id 
WHERE p.product_id IN (@product1_id, @product2_id, @product3_id);

SELECT '' AS '';
SELECT 'CUSTOMERS CREATED:' AS '';
SELECT CONCAT(first_name, ' ', last_name) AS customer_name, email, phone 
FROM users 
WHERE user_id IN (@customer1_id, @customer2_id, @customer3_id);

SELECT '' AS '';
SELECT 'ORDERS CREATED:' AS '';
SELECT 
    o.order_id,
    CONCAT(u.first_name, ' ', u.last_name) AS customer,
    s.business_name AS supplier,
    p.name AS product,
    o.total_amount,
    o.status,
    o.payment_status
FROM `order` o
JOIN users u ON o.user_id = u.user_id
JOIN order_item oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
JOIN supplier s ON oi.supplier_id = s.supplier_id
WHERE o.order_id IN (@order1_id, @order2_id, @order3_id)
ORDER BY o.order_id;

SELECT '' AS '';
SELECT '========================================' AS '';
SELECT 'LOGIN CREDENTIALS (All passwords: customer123 or supplier123)' AS '';
SELECT '========================================' AS '';
SELECT '' AS '';
SELECT 'CUSTOMERS:' AS '';
SELECT '  customer1@example.com - John Doe (Cancelled Order)' AS '';
SELECT '  customer2@example.com - Jane Smith (Completed Order)' AS '';
SELECT '  customer3@example.com - Mike Johnson (Pending Order)' AS '';
SELECT '' AS '';
SELECT 'SUPPLIERS:' AS '';
SELECT '  supplier1@styleup.com - Fashion House Co.' AS '';
SELECT '  supplier2@styleup.com - Elegant Designs Ltd.' AS '';
SELECT '  supplier3@styleup.com - Style Masters Inc.' AS '';
SELECT '========================================' AS '';
