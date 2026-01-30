-- ============================================
-- Complete Database Fix & Sample Data
-- ============================================

-- Use the database
USE styleup_db;

-- ============================================
-- 1. CREATE ADMIN TABLE (if not exists)
-- ============================================

CREATE TABLE IF NOT EXISTS admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'ADMIN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. ADD ADMIN ACCOUNT
-- ============================================

-- Delete existing admin if exists
DELETE FROM admin WHERE email = 'admin1@styleup.com';

-- Insert admin account
-- Password: admin123 (hashed with bcrypt)
INSERT INTO admin (name, email, password, role, created_at) 
VALUES (
    'Admin User',
    'admin1@styleup.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'ADMIN',
    NOW()
);

-- Also add to users table for consistency
DELETE FROM users WHERE email = 'admin1@styleup.com';
INSERT INTO users (email, password, first_name, last_name, role, status, email_verified, created_at) 
VALUES (
    'admin1@styleup.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Admin',
    'User',
    'ADMIN',
    'ACTIVE',
    TRUE,
    NOW()
);

-- ============================================
-- 3. ADD SAMPLE CATEGORIES (if not exist)
-- ============================================

INSERT IGNORE INTO categories (name, slug, description, is_active, sort_order) VALUES
('Fashion', 'fashion', 'Clothing and fashion accessories', TRUE, 1),
('Electronics', 'electronics', 'Electronic devices and gadgets', TRUE, 2),
('Home & Decor', 'home-decor', 'Home decoration and furniture', TRUE, 3),
('Paintings', 'paintings', 'Art and paintings collection', TRUE, 4),
('Accessories', 'accessories', 'Fashion accessories and jewelry', TRUE, 5);

-- ============================================
-- 3. ADD SAMPLE SUPPLIERS
-- ============================================

-- Add supplier users
INSERT IGNORE INTO users (email, password, first_name, last_name, role, status, email_verified) VALUES
('supplier1@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Supplier', 'SUPPLIER', 'ACTIVE', TRUE),
('supplier2@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane', 'Supplier', 'SUPPLIER', 'ACTIVE', TRUE),
('supplier3@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mike', 'Supplier', 'SUPPLIER', 'ACTIVE', TRUE);

-- Add supplier details
INSERT IGNORE INTO suppliers (user_id, business_name, business_type, business_email, approval_status) 
SELECT id, 'TechStore Inc', 'Electronics', 'supplier1@styleup.com', 'APPROVED' FROM users WHERE email = 'supplier1@styleup.com'
UNION ALL
SELECT id, 'Fashion Hub', 'Fashion', 'supplier2@styleup.com', 'APPROVED' FROM users WHERE email = 'supplier2@styleup.com'
UNION ALL
SELECT id, 'Art Gallery', 'Art & Decor', 'supplier3@styleup.com', 'APPROVED' FROM users WHERE email = 'supplier3@styleup.com';

-- ============================================
-- 4. ADD SAMPLE CUSTOMERS
-- ============================================

INSERT IGNORE INTO users (email, password, first_name, last_name, role, status, email_verified) VALUES
('customer1@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Alice', 'Johnson', 'USER', 'ACTIVE', TRUE),
('customer2@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Bob', 'Smith', 'USER', 'ACTIVE', TRUE),
('customer3@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Carol', 'Williams', 'USER', 'ACTIVE', TRUE);

-- ============================================
-- 5. ADD SAMPLE PRODUCTS
-- ============================================

-- Get supplier IDs
SET @supplier1_id = (SELECT id FROM suppliers WHERE business_name = 'TechStore Inc' LIMIT 1);
SET @supplier2_id = (SELECT id FROM suppliers WHERE business_name = 'Fashion Hub' LIMIT 1);
SET @supplier3_id = (SELECT id FROM suppliers WHERE business_name = 'Art Gallery' LIMIT 1);

-- Get category IDs
SET @cat_electronics = (SELECT id FROM categories WHERE slug = 'electronics' LIMIT 1);
SET @cat_fashion = (SELECT id FROM categories WHERE slug = 'fashion' LIMIT 1);
SET @cat_paintings = (SELECT id FROM categories WHERE slug = 'paintings' LIMIT 1);

-- Add products
INSERT INTO products (supplier_id, category_id, name, slug, description, price, quantity, approval_status, is_active) VALUES
(@supplier1_id, @cat_electronics, 'Wireless Headphones', 'wireless-headphones-1', 'High-quality wireless headphones with noise cancellation', 89.99, 50, 'APPROVED', TRUE),
(@supplier1_id, @cat_electronics, 'Smart Watch', 'smart-watch-1', 'Feature-rich smartwatch with fitness tracking', 199.99, 30, 'APPROVED', TRUE),
(@supplier1_id, @cat_electronics, 'Bluetooth Speaker', 'bluetooth-speaker-1', 'Portable bluetooth speaker with amazing sound', 49.99, 100, 'APPROVED', TRUE),
(@supplier2_id, @cat_fashion, 'Designer T-Shirt', 'designer-tshirt-1', 'Premium cotton t-shirt with modern design', 29.99, 200, 'APPROVED', TRUE),
(@supplier2_id, @cat_fashion, 'Denim Jeans', 'denim-jeans-1', 'Classic denim jeans for everyday wear', 59.99, 150, 'APPROVED', TRUE),
(@supplier2_id, @cat_fashion, 'Leather Jacket', 'leather-jacket-1', 'Genuine leather jacket with premium finish', 199.99, 50, 'APPROVED', TRUE),
(@supplier3_id, @cat_paintings, 'Abstract Art Canvas', 'abstract-art-1', 'Beautiful abstract painting on canvas', 149.99, 20, 'APPROVED', TRUE),
(@supplier3_id, @cat_paintings, 'Landscape Painting', 'landscape-painting-1', 'Stunning landscape oil painting', 299.99, 15, 'APPROVED', TRUE),
(@supplier3_id, @cat_paintings, 'Modern Wall Art', 'modern-wall-art-1', 'Contemporary wall art for modern homes', 89.99, 40, 'APPROVED', TRUE);

-- ============================================
-- 6. ADD PRODUCT VARIANTS TABLE (if not exists)
-- ============================================

CREATE TABLE IF NOT EXISTS product_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    sku VARCHAR(100) UNIQUE,
    color VARCHAR(50),
    size VARCHAR(50),
    price_adjustment DECIMAL(10,2) DEFAULT 0.00,
    quantity INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_id (product_id),
    INDEX idx_sku (sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 7. ADD SAMPLE ORDERS
-- ============================================

-- Get customer IDs
SET @customer1_id = (SELECT id FROM users WHERE email = 'customer1@test.com' LIMIT 1);
SET @customer2_id = (SELECT id FROM users WHERE email = 'customer2@test.com' LIMIT 1);

-- Get product IDs
SET @product1_id = (SELECT id FROM products WHERE slug = 'wireless-headphones-1' LIMIT 1);
SET @product2_id = (SELECT id FROM products WHERE slug = 'designer-tshirt-1' LIMIT 1);
SET @product3_id = (SELECT id FROM products WHERE slug = 'abstract-art-1' LIMIT 1);

-- Add orders
INSERT INTO orders (order_number, user_id, status, payment_status, subtotal, total, shipping_address) VALUES
(CONCAT('ORD-', UNIX_TIMESTAMP(), '-1'), @customer1_id, 'PENDING', 'PAID', 89.99, 89.99, '{"address": "123 Main St", "city": "New York", "state": "NY", "zip": "10001"}'),
(CONCAT('ORD-', UNIX_TIMESTAMP(), '-2'), @customer2_id, 'PROCESSING', 'PAID', 29.99, 29.99, '{"address": "456 Oak Ave", "city": "Los Angeles", "state": "CA", "zip": "90001"}'),
(CONCAT('ORD-', UNIX_TIMESTAMP(), '-3'), @customer1_id, 'SHIPPED', 'PAID', 149.99, 149.99, '{"address": "789 Pine Rd", "city": "Chicago", "state": "IL", "zip": "60601"}');

-- Add order items
SET @order1_id = (SELECT id FROM orders WHERE user_id = @customer1_id ORDER BY id DESC LIMIT 1);
SET @order2_id = (SELECT id FROM orders WHERE user_id = @customer2_id ORDER BY id DESC LIMIT 1);

INSERT INTO order_items (order_id, product_id, supplier_id, product_name, quantity, price, subtotal) VALUES
(@order1_id, @product1_id, @supplier1_id, 'Wireless Headphones', 1, 89.99, 89.99),
(@order2_id, @product2_id, @supplier2_id, 'Designer T-Shirt', 1, 29.99, 29.99);

-- ============================================
-- 8. ADD SAMPLE NOTIFICATIONS
-- ============================================

-- Get admin ID
SET @admin_id = (SELECT id FROM users WHERE email = 'admin1@styleup.com' LIMIT 1);

INSERT INTO notifications (user_id, type, title, message, is_read) VALUES
(@admin_id, 'SYSTEM', 'Welcome to StyleUp', 'Your admin account has been set up successfully!', FALSE),
(@admin_id, 'INFO', 'Sample Data Added', 'Sample products, suppliers, and orders have been added to the system.', FALSE);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

SELECT '=== ADMIN ACCOUNT (admin table) ===' as '';
SELECT admin_id, name, email, role FROM admin;

SELECT '=== ADMIN ACCOUNT (users table) ===' as '';
SELECT id, email, first_name, last_name, role, status FROM users WHERE role = 'ADMIN';

SELECT '=== CATEGORIES ===' as '';
SELECT id, name, slug, is_active FROM categories;

SELECT '=== SUPPLIERS ===' as '';
SELECT s.id, s.business_name, u.email, s.approval_status 
FROM suppliers s 
JOIN users u ON s.user_id = u.id;

SELECT '=== PRODUCTS ===' as '';
SELECT p.id, p.name, s.business_name as supplier, c.name as category, p.price, p.quantity, p.approval_status 
FROM products p
JOIN suppliers s ON p.supplier_id = s.id
JOIN categories c ON p.category_id = c.id;

SELECT '=== ORDERS ===' as '';
SELECT o.id, o.order_number, u.email as customer, o.status, o.total 
FROM orders o
JOIN users u ON o.user_id = u.id;

SELECT '=== NOTIFICATIONS ===' as '';
SELECT id, user_id, type, title, is_read FROM notifications;

SELECT '=== DATABASE SETUP COMPLETE ===' as '';
