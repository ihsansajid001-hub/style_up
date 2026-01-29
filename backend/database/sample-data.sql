-- ============================================
-- Style Up Database - Sample Data
-- Database: style_up_db
-- This script inserts sample data for all 19 tables
-- At least 3 records per table
-- ============================================

-- ============================================
-- 1. ADMIN TABLE (3 records)
-- ============================================
INSERT INTO admin (name, email, password, created_at) VALUES
('Admin One', 'admin1@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW()),
('Admin Two', 'admin2@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW()),
('Super Admin', 'superadmin@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW());

-- ============================================
-- 2. USERS TABLE (6 records - 3 customers + 3 suppliers)
-- ============================================
INSERT INTO users (email, password, first_login, role, status, profile_picture) VALUES
('john.doe@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW(), 'CUSTOMER', 'ACTIVE', NULL),
('jane.smith@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW(), 'CUSTOMER', 'ACTIVE', NULL),
('mike.wilson@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW(), 'CUSTOMER', 'ACTIVE', NULL),
('supplier1@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW(), 'SUPPLIER', 'ACTIVE', NULL),
('supplier2@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW(), 'SUPPLIER', 'ACTIVE', NULL),
('supplier3@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW(), 'SUPPLIER', 'ACTIVE', NULL);

-- ============================================
-- 3. ADDRESS TABLE (6 records - 2 per customer)
-- ============================================
INSERT INTO address (address_line, city, state, postal_code, country, is_default, user_id) VALUES
('123 Main Street, Apt 4B', 'New York', 'NY', '10001', 'USA', TRUE, 1),
('456 Oak Avenue', 'New York', 'NY', '10002', 'USA', FALSE, 1),
('789 Pine Road', 'Los Angeles', 'CA', '90001', 'USA', TRUE, 2),
('321 Elm Street', 'Los Angeles', 'CA', '90002', 'USA', FALSE, 2),
('555 Maple Drive', 'Chicago', 'IL', '60601', 'USA', TRUE, 3),
('777 Cedar Lane', 'Chicago', 'IL', '60602', 'USA', FALSE, 3);

-- ============================================
-- 4. CUSTOMER TABLE (3 records)
-- ============================================
INSERT INTO customer (full_name, phone, dob_date, email, profile_picture, user_id) VALUES
('John Doe', '+1-555-0101', '1990-05-15', 'john.doe@example.com', NULL, 1),
('Jane Smith', '+1-555-0102', '1992-08-22', 'jane.smith@example.com', NULL, 2),
('Mike Wilson', '+1-555-0103', '1988-12-10', 'mike.wilson@example.com', NULL, 3);

-- ============================================
-- 5. SUPPLIER TABLE (3 records)
-- ============================================
INSERT INTO supplier (business_name, approval_status, contact, total_products, total_earnings, approval_date, profile_picture, user_id) VALUES
('Fashion Hub Inc', 'APPROVED', '+1-555-1001', 15, 25000.00, NOW(), NULL, 4),
('Art Gallery Co', 'APPROVED', '+1-555-1002', 10, 18000.00, NOW(), NULL, 5),
('Decor Masters', 'PENDING', '+1-555-1003', 5, 5000.00, NULL, NULL, 6);

-- ============================================
-- 6. CATEGORY TABLE (4 records)
-- ============================================
INSERT INTO category (category_name, description, image_url, is_active) VALUES
('Fashion', 'Clothing and fashion accessories', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d', TRUE),
('Paintings', 'Art and paintings collection', 'https://images.unsplash.com/photo-1614082636396-f8927eb06739', TRUE),
('Decorations', 'Home and office decorations', 'https://images.unsplash.com/photo-1615873968403-89e068629265', TRUE),
('Accessories', 'Fashion accessories and jewelry', 'https://images.unsplash.com/photo-1725368844213-c167fe556f98', TRUE);

-- ============================================
-- 7. PRODUCTS TABLE (12 records - 3 per category)
-- ============================================
INSERT INTO products (product_name, price, stock_quantity, description, status, approval_status, sales_count, color, size, category_id, supplier_id) VALUES
-- Fashion Products (Category 1, Supplier 1)
('Classic White T-Shirt', 29.99, 100, 'Premium cotton white t-shirt, perfect for everyday wear', 'ACTIVE', 'APPROVED', 45, 'White', 'M', 1, 1),
('Blue Denim Jeans', 79.99, 75, 'Comfortable slim-fit denim jeans with stretch fabric', 'ACTIVE', 'APPROVED', 32, 'Blue', 'L', 1, 1),
('Black Leather Jacket', 199.99, 30, 'Genuine leather jacket with modern design', 'ACTIVE', 'APPROVED', 18, 'Black', 'L', 1, 1),

-- Paintings Products (Category 2, Supplier 2)
('Abstract Sunset', 299.99, 5, 'Beautiful abstract painting of sunset colors', 'ACTIVE', 'APPROVED', 8, 'Multi', 'Large', 2, 2),
('Mountain Landscape', 349.99, 3, 'Stunning mountain landscape oil painting', 'ACTIVE', 'APPROVED', 5, 'Multi', 'Large', 2, 2),
('Modern Art Portrait', 249.99, 7, 'Contemporary portrait with bold colors', 'ACTIVE', 'APPROVED', 12, 'Multi', 'Medium', 2, 2),

-- Decorations Products (Category 3, Supplier 2)
('Ceramic Vase Set', 89.99, 50, 'Set of 3 elegant ceramic vases for home decor', 'ACTIVE', 'APPROVED', 25, 'White', 'Medium', 3, 2),
('Wall Mirror Gold Frame', 149.99, 20, 'Decorative wall mirror with gold-plated frame', 'ACTIVE', 'APPROVED', 15, 'Gold', 'Large', 3, 2),
('Scented Candle Collection', 39.99, 100, 'Set of 5 luxury scented candles', 'ACTIVE', 'APPROVED', 60, 'Multi', 'Small', 3, 2),

-- Accessories Products (Category 4, Supplier 1)
('Leather Wallet', 49.99, 80, 'Genuine leather bifold wallet with RFID protection', 'ACTIVE', 'APPROVED', 40, 'Brown', 'One Size', 4, 1),
('Silver Watch', 159.99, 25, 'Elegant silver watch with leather strap', 'ACTIVE', 'APPROVED', 22, 'Silver', 'One Size', 4, 1),
('Designer Sunglasses', 129.99, 45, 'UV protection designer sunglasses', 'ACTIVE', 'APPROVED', 35, 'Black', 'One Size', 4, 1);

-- ============================================
-- 8. PRODUCT_IMAGES TABLE (36 records - 3 per product)
-- ============================================
INSERT INTO product_images (image_url, is_primary, display_order, product_id) VALUES
-- Product 1 Images
('https://images.unsplash.com/photo-1521572163474-6864f9cf17ab', TRUE, 1, 1),
('https://images.unsplash.com/photo-1583743814966-8936f5b7be1a', FALSE, 2, 1),
('https://images.unsplash.com/photo-1622445275463-afa2ab738c34', FALSE, 3, 1),
-- Product 2 Images
('https://images.unsplash.com/photo-1542272604-787c3835535d', TRUE, 1, 2),
('https://images.unsplash.com/photo-1541099649105-f69ad21f3246', FALSE, 2, 2),
('https://images.unsplash.com/photo-1475178626620-a4d074967452', FALSE, 3, 2),
-- Product 3 Images
('https://images.unsplash.com/photo-1551028719-00167b16eac5', TRUE, 1, 3),
('https://images.unsplash.com/photo-1520975954732-35dd22299614', FALSE, 2, 3),
('https://images.unsplash.com/photo-1591047139829-d91aecb6caea', FALSE, 3, 3),
-- Product 4 Images
('https://images.unsplash.com/photo-1547891654-e66ed7ebb968', TRUE, 1, 4),
('https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5', FALSE, 2, 4),
('https://images.unsplash.com/photo-1561214115-f2f134cc4912', FALSE, 3, 4),
-- Product 5 Images
('https://images.unsplash.com/photo-1549887534-1541e9326642', TRUE, 1, 5),
('https://images.unsplash.com/photo-1520420097861-e4959843b682', FALSE, 2, 5),
('https://images.unsplash.com/photo-1513519245088-0e12902e35ca', FALSE, 3, 5),
-- Product 6 Images
('https://images.unsplash.com/photo-1578301978693-85fa9c0320b9', TRUE, 1, 6),
('https://images.unsplash.com/photo-1561214115-f2f134cc4912', FALSE, 2, 6),
('https://images.unsplash.com/photo-1547891654-e66ed7ebb968', FALSE, 3, 6),
-- Product 7 Images
('https://images.unsplash.com/photo-1578500494198-246f612d3b3d', TRUE, 1, 7),
('https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261', FALSE, 2, 7),
('https://images.unsplash.com/photo-1610701596007-11502861dcfa', FALSE, 3, 7),
-- Product 8 Images
('https://images.unsplash.com/photo-1618220179428-22790b461013', TRUE, 1, 8),
('https://images.unsplash.com/photo-1545128485-c400e7702796', FALSE, 2, 8),
('https://images.unsplash.com/photo-1616486338812-3dadae4b4ace', FALSE, 3, 8),
-- Product 9 Images
('https://images.unsplash.com/photo-1602874801006-e24aa9f9e22e', TRUE, 1, 9),
('https://images.unsplash.com/photo-1603006905003-be475563bc59', FALSE, 2, 9),
('https://images.unsplash.com/photo-1588854337221-4cf9fa96e6e4', FALSE, 3, 9),
-- Product 10 Images
('https://images.unsplash.com/photo-1627123424574-724758594e93', TRUE, 1, 10),
('https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa', FALSE, 2, 10),
('https://images.unsplash.com/photo-1624222247344-550fb60583bb', FALSE, 3, 10),
-- Product 11 Images
('https://images.unsplash.com/photo-1524805444758-089113d48a6d', TRUE, 1, 11),
('https://images.unsplash.com/photo-1509941943102-10c232535736', FALSE, 2, 11),
('https://images.unsplash.com/photo-1611652022419-a9419f74343d', FALSE, 3, 11),
-- Product 12 Images
('https://images.unsplash.com/photo-1511499767150-a48a237f0083', TRUE, 1, 12),
('https://images.unsplash.com/photo-1572635196237-14b3f281503f', FALSE, 2, 12),
('https://images.unsplash.com/photo-1577803645773-f96470509666', FALSE, 3, 12);

-- ============================================
-- 9. PRODUCT_REVIEW TABLE (9 records - 3 per customer)
-- ============================================
INSERT INTO product_review (comment, rating, review_text, customer_id, product_id) VALUES
('Great quality!', 5, 'This t-shirt is amazing! Very comfortable and fits perfectly.', 1, 1),
('Love these jeans', 5, 'Best jeans I have ever bought. Highly recommend!', 1, 2),
('Beautiful painting', 4, 'The colors are vibrant and it looks great in my living room.', 1, 4),
('Perfect fit', 5, 'The leather jacket fits like a glove. Worth every penny!', 2, 3),
('Nice vase set', 4, 'Good quality vases, perfect for my home decor.', 2, 7),
('Excellent watch', 5, 'Very elegant watch, gets lots of compliments.', 2, 11),
('Good wallet', 4, 'Quality leather wallet with RFID protection. Very satisfied.', 3, 10),
('Amazing candles', 5, 'The scents are wonderful and they last a long time.', 3, 9),
('Stylish sunglasses', 5, 'Great design and excellent UV protection.', 3, 12);

-- ============================================
-- 10. WISHLIST TABLE (6 records - 2 per customer)
-- ============================================
INSERT INTO wishlist (customer_id, product_id) VALUES
(1, 5),
(1, 8),
(2, 6),
(2, 9),
(3, 4),
(3, 7);

-- ============================================
-- 11. CART TABLE (3 records - 1 per customer)
-- ============================================
INSERT INTO cart (customer_id) VALUES
(1),
(2),
(3);

-- ============================================
-- 12. CART_ITEM TABLE (6 records - 2 per cart)
-- ============================================
INSERT INTO cart_item (quantity, cart_id, product_id) VALUES
(2, 1, 1),
(1, 1, 10),
(1, 2, 3),
(3, 2, 9),
(1, 3, 11),
(2, 3, 12);

-- ============================================
-- 13. ORDERS TABLE (6 records - 2 per customer)
-- ============================================
INSERT INTO orders (order_number, total_amount, status, shipping_method, customer_id, address_id) VALUES
('ORD-2024-001', 109.98, 'DELIVERED', 'Standard Shipping', 1, 1),
('ORD-2024-002', 349.99, 'SHIPPED', 'Express Shipping', 1, 1),
('ORD-2024-003', 199.99, 'PROCESSING', 'Standard Shipping', 2, 3),
('ORD-2024-004', 289.98, 'DELIVERED', 'Express Shipping', 2, 3),
('ORD-2024-005', 209.98, 'PENDING', 'Standard Shipping', 3, 5),
('ORD-2024-006', 129.99, 'DELIVERED', 'Standard Shipping', 3, 5);

-- ============================================
-- 14. ORDER_ITEM TABLE (12 records - 2 per order)
-- ============================================
INSERT INTO order_item (quantity, price, order_id, product_id) VALUES
-- Order 1 Items
(2, 29.99, 1, 1),
(1, 49.99, 1, 10),
-- Order 2 Items
(1, 349.99, 2, 5),
-- Order 3 Items
(1, 199.99, 3, 3),
-- Order 4 Items
(1, 149.99, 4, 8),
(2, 39.99, 4, 9),
(1, 49.99, 4, 10),
-- Order 5 Items
(1, 159.99, 5, 11),
(1, 49.99, 5, 10),
-- Order 6 Items
(1, 129.99, 6, 12);

-- ============================================
-- 15. PAYMENT_METHOD TABLE (6 records - 2 per customer)
-- ============================================
INSERT INTO payment_method (payment_type, card_holder_name, card_last_four, expiry_date, is_default, customer_id) VALUES
('CREDIT_CARD', 'John Doe', '4532', '12/2026', TRUE, 1),
('PAYPAL', 'John Doe', NULL, NULL, FALSE, 1),
('DEBIT_CARD', 'Jane Smith', '6789', '08/2025', TRUE, 2),
('CREDIT_CARD', 'Jane Smith', '1234', '03/2027', FALSE, 2),
('CREDIT_CARD', 'Mike Wilson', '9876', '11/2026', TRUE, 3),
('CASH_ON_DELIVERY', 'Mike Wilson', NULL, NULL, FALSE, 3);

-- ============================================
-- 16. PAYMENT TABLE (6 records - 1 per order)
-- ============================================
INSERT INTO payment (payment_status, refund_amount, subtotal, order_id, payment_method_id) VALUES
('COMPLETED', 0.00, 109.98, 1, 1),
('COMPLETED', 0.00, 349.99, 2, 1),
('PENDING', 0.00, 199.99, 3, 3),
('COMPLETED', 0.00, 289.98, 4, 3),
('PENDING', 0.00, 209.98, 5, 5),
('COMPLETED', 0.00, 129.99, 6, 5);

-- ============================================
-- 17. ACTIVITY_LOGS TABLE (9 records)
-- ============================================
INSERT INTO activity_logs (admin_id, user_id, order_id, action_type, description) VALUES
(1, NULL, NULL, 'ADMIN_LOGIN', 'Admin One logged into the system'),
(1, 4, NULL, 'SUPPLIER_APPROVED', 'Approved supplier: Fashion Hub Inc'),
(1, 5, NULL, 'SUPPLIER_APPROVED', 'Approved supplier: Art Gallery Co'),
(2, NULL, 1, 'ORDER_UPDATED', 'Updated order status to DELIVERED'),
(2, NULL, 2, 'ORDER_UPDATED', 'Updated order status to SHIPPED'),
(1, NULL, NULL, 'PRODUCT_APPROVED', 'Approved multiple products for sale'),
(2, 1, NULL, 'USER_REGISTERED', 'New customer registered: John Doe'),
(2, 2, NULL, 'USER_REGISTERED', 'New customer registered: Jane Smith'),
(1, 3, NULL, 'USER_REGISTERED', 'New customer registered: Mike Wilson');

-- ============================================
-- 18. NOTIFICATIONS TABLE (12 records - 4 per user)
-- ============================================
INSERT INTO notifications (notification_type, message, is_read, user_id, order_id, product_id) VALUES
-- Customer 1 Notifications
('ORDER_CONFIRMED', 'Your order ORD-2024-001 has been confirmed', TRUE, 1, 1, NULL),
('ORDER_SHIPPED', 'Your order ORD-2024-001 has been shipped', TRUE, 1, 1, NULL),
('ORDER_DELIVERED', 'Your order ORD-2024-001 has been delivered', TRUE, 1, 1, NULL),
('PRODUCT_BACK_IN_STOCK', 'Mountain Landscape is back in stock', FALSE, 1, NULL, 5),

-- Customer 2 Notifications
('ORDER_CONFIRMED', 'Your order ORD-2024-003 has been confirmed', TRUE, 2, 3, NULL),
('ORDER_PROCESSING', 'Your order ORD-2024-003 is being processed', TRUE, 2, 3, NULL),
('PRODUCT_PRICE_DROP', 'Price drop on Ceramic Vase Set', FALSE, 2, NULL, 7),
('ORDER_DELIVERED', 'Your order ORD-2024-004 has been delivered', TRUE, 2, 4, NULL),

-- Customer 3 Notifications
('ORDER_CONFIRMED', 'Your order ORD-2024-005 has been confirmed', FALSE, 3, 5, NULL),
('PRODUCT_BACK_IN_STOCK', 'Abstract Sunset is back in stock', FALSE, 3, NULL, 4),
('ORDER_DELIVERED', 'Your order ORD-2024-006 has been delivered', TRUE, 3, 6, NULL),
('PRODUCT_REVIEW_REQUEST', 'Please review your recent purchase', FALSE, 3, 6, 12);

-- ============================================
-- 19. TRASH TABLE (6 records - 2 orders, 2 users, 2 products)
-- ============================================
INSERT INTO trash (order_id, user_id, product_id, deleted_by) VALUES
(NULL, NULL, NULL, 1),
(NULL, NULL, NULL, 1),
(NULL, NULL, NULL, 2),
(NULL, NULL, NULL, 2),
(NULL, NULL, NULL, 1),
(NULL, NULL, NULL, 2);

-- ============================================
-- SAMPLE DATA INSERTION COMPLETE
-- ============================================
-- Summary:
-- 1. Admin: 3 records
-- 2. Users: 6 records (3 customers + 3 suppliers)
-- 3. Address: 6 records
-- 4. Customer: 3 records
-- 5. Supplier: 3 records
-- 6. Category: 4 records
-- 7. Products: 12 records (3 per category)
-- 8. Product_Images: 36 records (3 per product)
-- 9. Product_Review: 9 records
-- 10. Wishlist: 6 records
-- 11. Cart: 3 records
-- 12. Cart_Item: 6 records
-- 13. Orders: 6 records
-- 14. Order_Item: 12 records
-- 15. Payment_Method: 6 records
-- 16. Payment: 6 records
-- 17. Activity_Logs: 9 records
-- 18. Notifications: 12 records
-- 19. Trash: 6 records
-- ============================================
