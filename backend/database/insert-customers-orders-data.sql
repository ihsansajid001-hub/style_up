-- ========================================
-- INSERT Customers, Suppliers & Orders Data
-- Direct INSERT statements (no variables)
-- ========================================

USE styleup_db;

-- ========================================
-- STEP 1: Insert Supplier Users & Profiles
-- ========================================

-- Supplier 1: Fashion House Co.
INSERT IGNORE INTO users (user_id, email, password, role, status, created_at) 
VALUES (101, 'supplier1@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'supplier', 'active', NOW());

INSERT IGNORE INTO supplier (supplier_id, user_id, business_name, contact, approval_status, total_products, total_earnings, created_at) 
VALUES (1, 101, 'Fashion House Co.', '+1-555-0101', 'approved', 1, 0.00, NOW());

-- Supplier 2: Elegant Designs Ltd.
INSERT IGNORE INTO users (user_id, email, password, role, status, created_at) 
VALUES (102, 'supplier2@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'supplier', 'active', NOW());

INSERT IGNORE INTO supplier (supplier_id, user_id, business_name, contact, approval_status, total_products, total_earnings, created_at) 
VALUES (2, 102, 'Elegant Designs Ltd.', '+1-555-0102', 'approved', 1, 0.00, NOW());

-- Supplier 3: Style Masters Inc.
INSERT IGNORE INTO users (user_id, email, password, role, status, created_at) 
VALUES (103, 'supplier3@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'supplier', 'active', NOW());

INSERT IGNORE INTO supplier (supplier_id, user_id, business_name, contact, approval_status, total_products, total_earnings, created_at) 
VALUES (3, 103, 'Style Masters Inc.', '+1-555-0103', 'approved', 1, 0.00, NOW());

-- ========================================
-- STEP 2: Insert Products for Each Supplier
-- ========================================

-- Product 1: From Supplier 1
INSERT IGNORE INTO products (product_id, supplier_id, name, description, price, stock_quantity, category_id, status, approval_status, created_at) 
VALUES (201, 1, 'Elegant Evening Dress', 'Beautiful evening dress perfect for special occasions', 50.00, 100, 1, 'active', 'approved', NOW());

-- Product 2: From Supplier 2
INSERT IGNORE INTO products (product_id, supplier_id, name, description, price, stock_quantity, category_id, status, approval_status, created_at) 
VALUES (202, 2, 'Designer Handbag Collection', 'Premium leather handbag with modern design', 75.00, 100, 1, 'active', 'approved', NOW());

-- Product 3: From Supplier 3
INSERT IGNORE INTO products (product_id, supplier_id, name, description, price, stock_quantity, category_id, status, approval_status, created_at) 
VALUES (203, 3, 'Luxury Watch Set', 'Elegant timepiece with premium materials', 100.00, 100, 1, 'active', 'approved', NOW());

-- ========================================
-- STEP 3: Insert Customer Users
-- ========================================

-- Customer 1: John Doe (Will have cancelled order)
INSERT IGNORE INTO users (user_id, email, password, first_name, last_name, phone, role, status, created_at) 
VALUES (301, 'customer1@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Doe', '+1-555-1001', 'customer', 'active', NOW());

-- Customer 2: Jane Smith (Will have completed order)
INSERT IGNORE INTO users (user_id, email, password, first_name, last_name, phone, role, status, created_at) 
VALUES (302, 'customer2@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane', 'Smith', '+1-555-1002', 'customer', 'active', NOW());

-- Customer 3: Mike Johnson (Will have pending order)
INSERT IGNORE INTO users (user_id, email, password, first_name, last_name, phone, role, status, created_at) 
VALUES (303, 'customer3@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mike', 'Johnson', '+1-555-1003', 'customer', 'active', NOW());

-- ========================================
-- STEP 4: Insert Orders with Different Statuses
-- ========================================

-- Order 1: CANCELLED (Customer 1 → Supplier 1)
INSERT IGNORE INTO `order` (order_id, user_id, total_amount, status, payment_status, shipping_address, created_at, updated_at) 
VALUES (401, 301, 100.00, 'cancelled', 'refunded', '123 Main St, New York, NY 10001', NOW(), NOW());

INSERT IGNORE INTO order_item (order_item_id, order_id, product_id, supplier_id, quantity, price, subtotal) 
VALUES (501, 401, 201, 1, 2, 50.00, 100.00);

-- Order 2: DELIVERED/COMPLETED (Customer 2 → Supplier 2)
INSERT IGNORE INTO `order` (order_id, user_id, total_amount, status, payment_status, shipping_address, created_at, updated_at) 
VALUES (402, 302, 150.00, 'delivered', 'paid', '456 Oak Ave, Los Angeles, CA 90001', NOW(), NOW());

INSERT IGNORE INTO order_item (order_item_id, order_id, product_id, supplier_id, quantity, price, subtotal) 
VALUES (502, 402, 202, 2, 2, 75.00, 150.00);

-- Order 3: PENDING (Customer 3 → Supplier 3)
INSERT IGNORE INTO `order` (order_id, user_id, total_amount, status, payment_status, shipping_address, created_at, updated_at) 
VALUES (403, 303, 200.00, 'pending', 'paid', '789 Pine Rd, Chicago, IL 60601', NOW(), NOW());

INSERT IGNORE INTO order_item (order_item_id, order_id, product_id, supplier_id, quantity, price, subtotal) 
VALUES (503, 403, 203, 3, 2, 100.00, 200.00);

-- ========================================
-- VERIFICATION: Show what was created
-- ========================================

SELECT '========================================' AS '';
SELECT '✓ DATA INSERTED SUCCESSFULLY!' AS '';
SELECT '========================================' AS '';

SELECT '' AS '';
SELECT '--- SUPPLIERS ---' AS '';
SELECT s.supplier_id, s.business_name, u.email, s.approval_status 
FROM supplier s 
JOIN users u ON s.user_id = u.user_id 
WHERE s.supplier_id IN (1, 2, 3);

SELECT '' AS '';
SELECT '--- PRODUCTS ---' AS '';
SELECT p.product_id, p.name, p.price, s.business_name AS supplier 
FROM products p 
JOIN supplier s ON p.supplier_id = s.supplier_id 
WHERE p.product_id IN (201, 202, 203);

SELECT '' AS '';
SELECT '--- CUSTOMERS ---' AS '';
SELECT user_id, CONCAT(first_name, ' ', last_name) AS name, email, phone 
FROM users 
WHERE user_id IN (301, 302, 303);

SELECT '' AS '';
SELECT '--- ORDERS ---' AS '';
SELECT 
    o.order_id,
    CONCAT(u.first_name, ' ', u.last_name) AS customer,
    s.business_name AS supplier,
    p.name AS product,
    oi.quantity,
    o.total_amount,
    o.status,
    o.payment_status
FROM `order` o
JOIN users u ON o.user_id = u.user_id
JOIN order_item oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
JOIN supplier s ON oi.supplier_id = s.supplier_id
WHERE o.order_id IN (401, 402, 403)
ORDER BY o.order_id;

SELECT '' AS '';
SELECT '========================================' AS '';
SELECT 'LOGIN CREDENTIALS' AS '';
SELECT '========================================' AS '';
SELECT 'All passwords: customer123 or supplier123' AS '';
SELECT '' AS '';
SELECT 'CUSTOMERS:' AS '';
SELECT '  customer1@example.com - John Doe (CANCELLED order)' AS '';
SELECT '  customer2@example.com - Jane Smith (COMPLETED order)' AS '';
SELECT '  customer3@example.com - Mike Johnson (PENDING order)' AS '';
SELECT '' AS '';
SELECT 'SUPPLIERS:' AS '';
SELECT '  supplier1@styleup.com - Fashion House Co.' AS '';
SELECT '  supplier2@styleup.com - Elegant Designs Ltd.' AS '';
SELECT '  supplier3@styleup.com - Style Masters Inc.' AS '';
SELECT '========================================' AS '';
