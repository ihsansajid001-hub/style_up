-- ============================================
-- REALISTIC SAMPLE DATA FOR STYLEUP
-- 3 Suppliers, 12 Products, Mixed Approval Status
-- ============================================

USE styleup_db;

-- ============================================
-- 1. CREATE ADMIN TABLE & ACCOUNT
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

DELETE FROM admin WHERE email = 'admin1@styleup.com';
INSERT INTO admin (name, email, password, role) VALUES
('Admin User', 'admin1@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ADMIN');

-- ============================================
-- 2. ADD CATEGORIES
-- ============================================

INSERT IGNORE INTO categories (name, slug, description, is_active, sort_order) VALUES
('Fashion', 'fashion', 'Clothing and fashion accessories', TRUE, 1),
('Electronics', 'electronics', 'Electronic devices and gadgets', TRUE, 2),
('Home & Decor', 'home-decor', 'Home decoration and furniture', TRUE, 3),
('Paintings', 'paintings', 'Art and paintings collection', TRUE, 4),
('Accessories', 'accessories', 'Fashion accessories and jewelry', TRUE, 5);

-- ============================================
-- 3. ADD 3 SUPPLIERS WITH USER ACCOUNTS
-- ============================================

-- Supplier 1: TechStore Inc (Electronics & Accessories)
DELETE FROM users WHERE email = 'techstore@styleup.com';
INSERT INTO users (email, password, first_name, last_name, role, status, email_verified, phone, city, country) VALUES
('techstore@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Tech', 'SUPPLIER', 'ACTIVE', TRUE, '+1-555-0101', 'San Francisco', 'USA');

SET @techstore_user_id = LAST_INSERT_ID();

INSERT INTO suppliers (user_id, business_name, business_type, business_email, business_phone, business_address, approval_status, rating, commission_rate) VALUES
(@techstore_user_id, 'TechStore Inc', 'Electronics & Gadgets', 'techstore@styleup.com', '+1-555-0101', '123 Tech Street, San Francisco, CA 94102', 'APPROVED', 4.5, 10.00);

SET @supplier1_id = LAST_INSERT_ID();

-- Supplier 2: Fashion Hub (Fashion & Accessories)
DELETE FROM users WHERE email = 'fashionhub@styleup.com';
INSERT INTO users (email, password, first_name, last_name, role, status, email_verified, phone, city, country) VALUES
('fashionhub@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah', 'Fashion', 'SUPPLIER', 'ACTIVE', TRUE, '+1-555-0202', 'New York', 'USA');

SET @fashionhub_user_id = LAST_INSERT_ID();

INSERT INTO suppliers (user_id, business_name, business_type, business_email, business_phone, business_address, approval_status, rating, commission_rate) VALUES
(@fashionhub_user_id, 'Fashion Hub', 'Fashion & Apparel', 'fashionhub@styleup.com', '+1-555-0202', '456 Fashion Ave, New York, NY 10001', 'APPROVED', 4.8, 10.00);

SET @supplier2_id = LAST_INSERT_ID();

-- Supplier 3: Art Gallery (Paintings & Home Decor)
DELETE FROM users WHERE email = 'artgallery@styleup.com';
INSERT INTO users (email, password, first_name, last_name, role, status, email_verified, phone, city, country) VALUES
('artgallery@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Michael', 'Artist', 'SUPPLIER', 'ACTIVE', TRUE, '+1-555-0303', 'Los Angeles', 'USA');

SET @artgallery_user_id = LAST_INSERT_ID();

INSERT INTO suppliers (user_id, business_name, business_type, business_email, business_phone, business_address, approval_status, rating, commission_rate) VALUES
(@artgallery_user_id, 'Art Gallery', 'Art & Home Decor', 'artgallery@styleup.com', '+1-555-0303', '789 Art Boulevard, Los Angeles, CA 90001', 'APPROVED', 4.7, 10.00);

SET @supplier3_id = LAST_INSERT_ID();

-- ============================================
-- 4. GET CATEGORY IDs
-- ============================================

SET @cat_fashion = (SELECT id FROM categories WHERE slug = 'fashion' LIMIT 1);
SET @cat_electronics = (SELECT id FROM categories WHERE slug = 'electronics' LIMIT 1);
SET @cat_home_decor = (SELECT id FROM categories WHERE slug = 'home-decor' LIMIT 1);
SET @cat_paintings = (SELECT id FROM categories WHERE slug = 'paintings' LIMIT 1);
SET @cat_accessories = (SELECT id FROM categories WHERE slug = 'accessories' LIMIT 1);

-- ============================================
-- 5. SUPPLIER 1 (TechStore) - 4 PRODUCTS
-- ============================================

-- Product 1: APPROVED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, compare_price, sku, quantity, low_stock_threshold, main_image, approval_status, is_active, rating, review_count, sales_count) VALUES
(@supplier1_id, @cat_electronics, 'Wireless Bluetooth Headphones', 'wireless-bluetooth-headphones', 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and superior sound quality. Perfect for music lovers and professionals.', 'Premium wireless headphones with noise cancellation', 89.99, 129.99, 'TECH-WH-001', 50, 10, '/images/products/headphones.jpg', 'APPROVED', TRUE, 4.5, 128, 45);

-- Product 2: APPROVED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active, rating, review_count, sales_count) VALUES
(@supplier1_id, @cat_electronics, 'Smart Watch Pro', 'smart-watch-pro', 'Advanced smartwatch with fitness tracking, heart rate monitor, GPS, and 7-day battery life. Compatible with iOS and Android.', 'Advanced smartwatch with fitness tracking', 199.99, 'TECH-SW-002', 30, '/images/products/smartwatch.jpg', 'APPROVED', TRUE, 4.7, 89, 32);

-- Product 3: PENDING (Waiting for admin approval)
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active) VALUES
(@supplier1_id, @cat_accessories, 'Leather Phone Case', 'leather-phone-case', 'Genuine leather phone case with card slots and magnetic closure. Available for all major phone models.', 'Genuine leather phone case', 29.99, 'TECH-PC-003', 100, '/images/products/phone-case.jpg', 'PENDING', FALSE);

-- Product 4: REJECTED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active, rejection_reason) VALUES
(@supplier1_id, @cat_electronics, 'Cheap USB Cable', 'cheap-usb-cable', 'Basic USB charging cable', 'USB cable', 2.99, 'TECH-USB-004', 500, NULL, 'REJECTED', FALSE, 'Product quality does not meet our standards. Please provide certified products with warranty.');

-- ============================================
-- 6. SUPPLIER 2 (Fashion Hub) - 4 PRODUCTS
-- ============================================

-- Product 5: APPROVED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, compare_price, sku, quantity, main_image, approval_status, is_active, rating, review_count, sales_count) VALUES
(@supplier2_id, @cat_fashion, 'Designer Cotton T-Shirt', 'designer-cotton-tshirt', 'Premium 100% organic cotton t-shirt with modern design. Soft, breathable, and perfect for everyday wear. Available in multiple colors.', 'Premium organic cotton t-shirt', 34.99, 49.99, 'FASH-TS-001', 200, '/images/products/tshirt.jpg', 'APPROVED', TRUE, 4.6, 156, 89);

-- Product 6: APPROVED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active, rating, review_count, sales_count) VALUES
(@supplier2_id, @cat_fashion, 'Classic Denim Jeans', 'classic-denim-jeans', 'Timeless denim jeans with perfect fit and comfort. Made from premium denim fabric with stretch for all-day comfort.', 'Classic fit denim jeans', 69.99, 'FASH-DJ-002', 150, '/images/products/jeans.jpg', 'APPROVED', TRUE, 4.4, 92, 67);

-- Product 7: APPROVED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, compare_price, sku, quantity, main_image, approval_status, is_active, rating, review_count, sales_count) VALUES
(@supplier2_id, @cat_accessories, 'Leather Handbag', 'leather-handbag', 'Elegant genuine leather handbag with multiple compartments. Perfect for work or casual outings. Includes adjustable strap.', 'Elegant genuine leather handbag', 129.99, 179.99, 'FASH-HB-003', 45, '/images/products/handbag.jpg', 'APPROVED', TRUE, 4.8, 73, 41);

-- Product 8: PENDING
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active) VALUES
(@supplier2_id, @cat_fashion, 'Summer Dress Collection', 'summer-dress-collection', 'Beautiful summer dress with floral pattern. Light and comfortable for warm weather.', 'Floral summer dress', 59.99, 'FASH-SD-004', 80, '/images/products/dress.jpg', 'PENDING', FALSE);

-- ============================================
-- 7. SUPPLIER 3 (Art Gallery) - 4 PRODUCTS
-- ============================================

-- Product 9: APPROVED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active, rating, review_count, sales_count) VALUES
(@supplier3_id, @cat_paintings, 'Abstract Canvas Art', 'abstract-canvas-art', 'Stunning abstract painting on premium canvas. Hand-painted by professional artists. Ready to hang with included hardware.', 'Hand-painted abstract canvas art', 299.99, 'ART-AC-001', 20, '/images/products/abstract-art.jpg', 'APPROVED', TRUE, 4.9, 45, 18);

-- Product 10: APPROVED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active, rating, review_count, sales_count) VALUES
(@supplier3_id, @cat_paintings, 'Landscape Oil Painting', 'landscape-oil-painting', 'Beautiful landscape oil painting depicting serene nature scenes. Museum-quality canvas with vibrant colors.', 'Serene landscape oil painting', 449.99, 'ART-LP-002', 15, '/images/products/landscape.jpg', 'APPROVED', TRUE, 4.7, 32, 12);

-- Product 11: APPROVED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active, rating, review_count, sales_count) VALUES
(@supplier3_id, @cat_home_decor, 'Modern Wall Clock', 'modern-wall-clock', 'Minimalist wall clock with silent movement. Perfect for living room, bedroom, or office. Battery included.', 'Minimalist silent wall clock', 39.99, 'ART-WC-003', 60, '/images/products/wall-clock.jpg', 'APPROVED', TRUE, 4.5, 67, 43);

-- Product 12: REJECTED
INSERT INTO products (supplier_id, category_id, name, slug, description, short_description, price, sku, quantity, main_image, approval_status, is_active, rejection_reason) VALUES
(@supplier3_id, @cat_home_decor, 'Plastic Flower Vase', 'plastic-flower-vase', 'Simple plastic vase', 'Plastic vase', 5.99, 'ART-PV-004', 200, NULL, 'REJECTED', FALSE, 'Product images required. Please upload high-quality product photos before resubmitting.');

-- ============================================
-- 8. ADD SAMPLE CUSTOMERS
-- ============================================

DELETE FROM users WHERE email IN ('alice@customer.com', 'bob@customer.com', 'carol@customer.com');

INSERT INTO users (email, password, first_name, last_name, role, status, email_verified, phone, city, country) VALUES
('alice@customer.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Alice', 'Johnson', 'USER', 'ACTIVE', TRUE, '+1-555-1001', 'Chicago', 'USA'),
('bob@customer.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Bob', 'Smith', 'USER', 'ACTIVE', TRUE, '+1-555-1002', 'Miami', 'USA'),
('carol@customer.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Carol', 'Williams', 'USER', 'ACTIVE', TRUE, '+1-555-1003', 'Seattle', 'USA');

-- ============================================
-- 9. ADD SAMPLE ORDERS
-- ============================================

SET @customer1_id = (SELECT id FROM users WHERE email = 'alice@customer.com' LIMIT 1);
SET @customer2_id = (SELECT id FROM users WHERE email = 'bob@customer.com' LIMIT 1);
SET @customer3_id = (SELECT id FROM users WHERE email = 'carol@customer.com' LIMIT 1);

-- Order 1: PENDING (Customer 1 ordered from Supplier 1)
INSERT INTO orders (order_number, user_id, status, payment_status, payment_method, subtotal, tax, shipping_cost, total, shipping_address) VALUES
(CONCAT('ORD-', UNIX_TIMESTAMP(), '-001'), @customer1_id, 'PENDING', 'PAID', 'Credit Card', 89.99, 7.20, 5.00, 102.19, 
'{"name": "Alice Johnson", "address": "123 Main St", "city": "Chicago", "state": "IL", "zip": "60601", "phone": "+1-555-1001"}');

SET @order1_id = LAST_INSERT_ID();

INSERT INTO order_items (order_id, product_id, supplier_id, product_name, product_sku, quantity, price, subtotal) VALUES
(@order1_id, (SELECT id FROM products WHERE sku = 'TECH-WH-001'), @supplier1_id, 'Wireless Bluetooth Headphones', 'TECH-WH-001', 1, 89.99, 89.99);

-- Order 2: PROCESSING (Customer 2 ordered from Supplier 2)
INSERT INTO orders (order_number, user_id, status, payment_status, payment_method, subtotal, tax, shipping_cost, total, shipping_address) VALUES
(CONCAT('ORD-', UNIX_TIMESTAMP(), '-002'), @customer2_id, 'PROCESSING', 'PAID', 'PayPal', 204.98, 16.40, 5.00, 226.38,
'{"name": "Bob Smith", "address": "456 Oak Ave", "city": "Miami", "state": "FL", "zip": "33101", "phone": "+1-555-1002"}');

SET @order2_id = LAST_INSERT_ID();

INSERT INTO order_items (order_id, product_id, supplier_id, product_name, product_sku, quantity, price, subtotal) VALUES
(@order2_id, (SELECT id FROM products WHERE sku = 'FASH-TS-001'), @supplier2_id, 'Designer Cotton T-Shirt', 'FASH-TS-001', 2, 34.99, 69.98),
(@order2_id, (SELECT id FROM products WHERE sku = 'FASH-HB-003'), @supplier2_id, 'Leather Handbag', 'FASH-HB-003', 1, 129.99, 129.99);

-- Order 3: SHIPPED (Customer 3 ordered from Supplier 3)
INSERT INTO orders (order_number, user_id, status, payment_status, payment_method, subtotal, tax, shipping_cost, total, tracking_number, carrier, shipping_address, shipped_at) VALUES
(CONCAT('ORD-', UNIX_TIMESTAMP(), '-003'), @customer3_id, 'SHIPPED', 'PAID', 'Credit Card', 299.99, 24.00, 10.00, 333.99, 'TRACK123456789', 'FedEx',
'{"name": "Carol Williams", "address": "789 Pine Rd", "city": "Seattle", "state": "WA", "zip": "98101", "phone": "+1-555-1003"}', NOW());

SET @order3_id = LAST_INSERT_ID();

INSERT INTO order_items (order_id, product_id, supplier_id, product_name, product_sku, quantity, price, subtotal) VALUES
(@order3_id, (SELECT id FROM products WHERE sku = 'ART-AC-001'), @supplier3_id, 'Abstract Canvas Art', 'ART-AC-001', 1, 299.99, 299.99);

-- ============================================
-- 10. ADD NOTIFICATIONS
-- ============================================

-- Notifications for suppliers about orders
INSERT INTO notifications (user_id, type, title, message, is_read) VALUES
(@techstore_user_id, 'NEW_ORDER', 'New Order Received', 'You have a new order #' || (SELECT order_number FROM orders WHERE id = @order1_id), FALSE),
(@fashionhub_user_id, 'NEW_ORDER', 'New Order Received', 'You have a new order #' || (SELECT order_number FROM orders WHERE id = @order2_id), FALSE);

-- Notifications for admin about pending products
INSERT INTO notifications (user_id, type, title, message, is_read) 
SELECT id, 'PRODUCT_PENDING', 'Products Pending Approval', '2 products are waiting for your approval', FALSE
FROM users WHERE role = 'ADMIN';

-- ============================================
-- 11. CREATE PRODUCT VARIANTS TABLE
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
    INDEX idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- VERIFICATION & SUMMARY
-- ============================================

SELECT '========================================' as '';
SELECT 'DATABASE SETUP COMPLETE!' as '';
SELECT '========================================' as '';

SELECT '' as '';
SELECT '=== ADMIN ACCOUNT ===' as '';
SELECT admin_id, name, email, 'admin123' as password FROM admin;

SELECT '' as '';
SELECT '=== SUPPLIERS (3) ===' as '';
SELECT s.id, s.business_name, u.email, 'admin123' as password, s.approval_status, s.rating
FROM suppliers s
JOIN users u ON s.user_id = u.id
ORDER BY s.id;

SELECT '' as '';
SELECT '=== CATEGORIES (5) ===' as '';
SELECT id, name, slug FROM categories ORDER BY sort_order;

SELECT '' as '';
SELECT '=== PRODUCTS BY STATUS ===' as '';
SELECT 
    approval_status,
    COUNT(*) as count,
    GROUP_CONCAT(name SEPARATOR ', ') as products
FROM products
GROUP BY approval_status;

SELECT '' as '';
SELECT '=== PRODUCTS DETAIL (12) ===' as '';
SELECT 
    p.id,
    p.name,
    s.business_name as supplier,
    c.name as category,
    p.price,
    p.quantity,
    p.approval_status,
    CASE 
        WHEN p.approval_status = 'APPROVED' THEN '✅ Visible on website'
        WHEN p.approval_status = 'PENDING' THEN '⏳ Waiting for approval'
        WHEN p.approval_status = 'REJECTED' THEN '❌ Rejected'
    END as status_note
FROM products p
JOIN suppliers s ON p.supplier_id = s.id
JOIN categories c ON p.category_id = c.id
ORDER BY s.business_name, p.id;

SELECT '' as '';
SELECT '=== ORDERS (3) ===' as '';
SELECT 
    o.order_number,
    CONCAT(u.first_name, ' ', u.last_name) as customer,
    s.business_name as supplier,
    o.status,
    o.total,
    CASE 
        WHEN o.status = 'PENDING' THEN '⏳ Supplier needs to accept'
        WHEN o.status = 'PROCESSING' THEN '📦 Supplier is preparing'
        WHEN o.status = 'SHIPPED' THEN '🚚 On the way'
    END as action_needed
FROM orders o
JOIN users u ON o.user_id = u.id
JOIN order_items oi ON o.id = oi.order_id
JOIN suppliers s ON oi.supplier_id = s.id
GROUP BY o.id
ORDER BY o.created_at DESC;

SELECT '' as '';
SELECT '=== SUMMARY ===' as '';
SELECT 
    (SELECT COUNT(*) FROM admin) as admins,
    (SELECT COUNT(*) FROM suppliers) as suppliers,
    (SELECT COUNT(*) FROM categories) as categories,
    (SELECT COUNT(*) FROM products) as total_products,
    (SELECT COUNT(*) FROM products WHERE approval_status = 'APPROVED') as approved_products,
    (SELECT COUNT(*) FROM products WHERE approval_status = 'PENDING') as pending_products,
    (SELECT COUNT(*) FROM products WHERE approval_status = 'REJECTED') as rejected_products,
    (SELECT COUNT(*) FROM orders) as orders,
    (SELECT COUNT(*) FROM users WHERE role = 'USER') as customers;

SELECT '' as '';
SELECT '========================================' as '';
SELECT '✅ Ready to test!' as '';
SELECT '========================================' as '';
