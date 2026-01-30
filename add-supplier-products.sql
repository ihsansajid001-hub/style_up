-- ============================================
-- ADD SAMPLE PRODUCTS FOR SUPPLIERS
-- ============================================
-- This script adds realistic products that suppliers can edit, update, and delete
-- Products will be in different approval statuses (PENDING, APPROVED, REJECTED)

USE style_up_db;

-- Get supplier IDs (we'll use existing suppliers)
SET @supplier1_id = (SELECT supplier_id FROM supplier WHERE user_id = (SELECT user_id FROM user WHERE email = 'supplier@styleup.com') LIMIT 1);
SET @supplier2_id = (SELECT supplier_id FROM supplier WHERE user_id = (SELECT user_id FROM user WHERE email = 'testsupplier@styleup.com') LIMIT 1);

-- If no suppliers exist, create one
INSERT IGNORE INTO user (email, password_hash, first_name, last_name, role, status, created_at)
VALUES ('supplier@styleup.com', '$2y$10$YourHashedPasswordHere', 'John', 'Supplier', 'SUPPLIER', 'ACTIVE', NOW());

SET @supplier_user_id = (SELECT user_id FROM user WHERE email = 'supplier@styleup.com' LIMIT 1);

INSERT IGNORE INTO supplier (user_id, business_name, business_email, approval_status, created_at)
VALUES (@supplier_user_id, 'Style Supplier Co.', 'supplier@styleup.com', 'APPROVED', NOW());

SET @supplier1_id = (SELECT supplier_id FROM supplier WHERE user_id = @supplier_user_id LIMIT 1);

-- Get category IDs
SET @fashion_cat = (SELECT category_id FROM category WHERE category_name = 'Fashion' LIMIT 1);
SET @decor_cat = (SELECT category_id FROM category WHERE category_name = 'Home Decor' LIMIT 1);
SET @art_cat = (SELECT category_id FROM category WHERE category_name = 'Art' LIMIT 1);

-- If categories don't exist, create them
INSERT IGNORE INTO category (category_name, description, created_at) VALUES
('Fashion', 'Clothing and accessories', NOW()),
('Home Decor', 'Decorative items for home', NOW()),
('Art', 'Paintings and artwork', NOW()),
('Accessories', 'Fashion accessories', NOW()),
('Furniture', 'Home furniture', NOW());

SET @fashion_cat = (SELECT category_id FROM category WHERE category_name = 'Fashion' LIMIT 1);
SET @decor_cat = (SELECT category_id FROM category WHERE category_name = 'Home Decor' LIMIT 1);
SET @art_cat = (SELECT category_id FROM category WHERE category_name = 'Art' LIMIT 1);
SET @accessories_cat = (SELECT category_id FROM category WHERE category_name = 'Accessories' LIMIT 1);
SET @furniture_cat = (SELECT category_id FROM category WHERE category_name = 'Furniture' LIMIT 1);

-- ============================================
-- INSERT APPROVED PRODUCTS (Supplier can edit/delete these)
-- ============================================

INSERT INTO products (supplier_id, category_id, product_name, description, price, stock_quantity, approval_status, status, created_at) VALUES
-- Fashion Products
(@supplier1_id, @fashion_cat, 'Vintage Denim Jacket', 'Classic denim jacket with vintage wash. Perfect for casual outings. Made from high-quality cotton denim.', 89.99, 25, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @fashion_cat, 'Silk Evening Dress', 'Elegant silk evening dress in midnight blue. Perfect for formal occasions. Sizes S-XL available.', 199.99, 15, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @fashion_cat, 'Leather Ankle Boots', 'Genuine leather ankle boots with comfortable heel. Available in black and brown.', 129.99, 30, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @fashion_cat, 'Cashmere Sweater', 'Luxurious cashmere sweater in multiple colors. Soft and warm for winter.', 149.99, 20, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @fashion_cat, 'Linen Summer Shirt', 'Breathable linen shirt perfect for summer. Available in white, beige, and light blue.', 59.99, 40, 'APPROVED', 'ACTIVE', NOW()),

-- Accessories
(@supplier1_id, @accessories_cat, 'Designer Leather Handbag', 'Premium leather handbag with gold hardware. Multiple compartments for organization.', 249.99, 12, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @accessories_cat, 'Silk Scarf Collection', 'Hand-printed silk scarves in various patterns. Each piece is unique.', 79.99, 35, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @accessories_cat, 'Sterling Silver Necklace', 'Elegant sterling silver necklace with pendant. Hypoallergenic and tarnish-resistant.', 119.99, 18, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @accessories_cat, 'Leather Belt Set', 'Set of 2 genuine leather belts - black and brown. Adjustable sizing.', 69.99, 28, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @accessories_cat, 'Sunglasses Collection', 'UV protection sunglasses in trendy styles. Polarized lenses included.', 89.99, 45, 'APPROVED', 'ACTIVE', NOW()),

-- Home Decor
(@supplier1_id, @decor_cat, 'Ceramic Vase Set', 'Set of 3 handcrafted ceramic vases in modern design. Perfect for flowers or as standalone decor.', 79.99, 22, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @decor_cat, 'Decorative Wall Mirror', 'Large decorative mirror with ornate gold frame. Adds elegance to any room.', 159.99, 10, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @decor_cat, 'Scented Candle Collection', 'Set of 5 luxury scented candles. Long-lasting with natural fragrances.', 49.99, 50, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @decor_cat, 'Throw Pillow Set', 'Set of 4 decorative throw pillows with removable covers. Various colors available.', 69.99, 35, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @decor_cat, 'Table Lamp Modern', 'Contemporary table lamp with adjustable brightness. Energy-efficient LED bulb included.', 89.99, 20, 'APPROVED', 'ACTIVE', NOW()),

-- Art Products
(@supplier1_id, @art_cat, 'Abstract Canvas Painting', 'Original abstract painting on canvas. Signed by artist. Ready to hang.', 299.99, 5, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @art_cat, 'Landscape Photography Print', 'High-quality landscape photography print. Museum-grade paper and framing.', 149.99, 15, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @art_cat, 'Watercolor Art Set', 'Set of 3 watercolor paintings. Nature-inspired themes. Framed and ready to display.', 199.99, 8, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @art_cat, 'Sculpture Bronze Finish', 'Modern sculpture with bronze finish. Perfect centerpiece for home or office.', 349.99, 6, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @art_cat, 'Wall Art Gallery Set', 'Set of 6 coordinated wall art pieces. Create your own gallery wall.', 179.99, 12, 'APPROVED', 'ACTIVE', NOW()),

-- Furniture
(@supplier1_id, @furniture_cat, 'Velvet Accent Chair', 'Luxurious velvet accent chair in emerald green. Comfortable and stylish.', 399.99, 8, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @furniture_cat, 'Coffee Table Wood', 'Solid wood coffee table with storage shelf. Modern minimalist design.', 299.99, 10, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @furniture_cat, 'Bookshelf Ladder Style', '5-tier ladder bookshelf in walnut finish. Space-saving design.', 179.99, 15, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @furniture_cat, 'Ottoman Storage', 'Storage ottoman with tufted top. Available in gray and beige.', 129.99, 20, 'APPROVED', 'ACTIVE', NOW()),
(@supplier1_id, @furniture_cat, 'Side Table Set', 'Set of 2 nesting side tables. Metal frame with wood top.', 149.99, 18, 'APPROVED', 'ACTIVE', NOW());

-- ============================================
-- INSERT PENDING PRODUCTS (Waiting for admin approval)
-- ============================================

INSERT INTO products (supplier_id, category_id, product_name, description, price, stock_quantity, approval_status, status, created_at) VALUES
(@supplier1_id, @fashion_cat, 'Designer Wool Coat', 'Premium wool coat with tailored fit. Perfect for winter season.', 349.99, 10, 'PENDING', 'INACTIVE', NOW()),
(@supplier1_id, @accessories_cat, 'Gold Watch Collection', 'Luxury gold-plated watch with automatic movement. Water-resistant.', 499.99, 5, 'PENDING', 'INACTIVE', NOW()),
(@supplier1_id, @decor_cat, 'Crystal Chandelier', 'Elegant crystal chandelier with LED lights. Modern design.', 599.99, 3, 'PENDING', 'INACTIVE', NOW()),
(@supplier1_id, @art_cat, 'Oil Painting Portrait', 'Custom oil painting portrait. Hand-painted by professional artist.', 799.99, 2, 'PENDING', 'INACTIVE', NOW()),
(@supplier1_id, @furniture_cat, 'Leather Sofa Set', '3-seater leather sofa in genuine leather. Comfortable and durable.', 1299.99, 4, 'PENDING', 'INACTIVE', NOW());

-- ============================================
-- INSERT REJECTED PRODUCTS (For testing rejection flow)
-- ============================================

INSERT INTO products (supplier_id, category_id, product_name, description, price, stock_quantity, approval_status, status, created_at) VALUES
(@supplier1_id, @fashion_cat, 'Basic T-Shirt', 'Simple cotton t-shirt. Basic design.', 19.99, 100, 'REJECTED', 'INACTIVE', NOW()),
(@supplier1_id, @accessories_cat, 'Plastic Jewelry', 'Costume jewelry made from plastic.', 9.99, 50, 'REJECTED', 'INACTIVE', NOW());

-- ============================================
-- ADD PRODUCT IMAGES
-- ============================================

-- Get product IDs for image insertion
SET @product1 = (SELECT product_id FROM products WHERE product_name = 'Vintage Denim Jacket' LIMIT 1);
SET @product2 = (SELECT product_id FROM products WHERE product_name = 'Silk Evening Dress' LIMIT 1);
SET @product3 = (SELECT product_id FROM products WHERE product_name = 'Leather Ankle Boots' LIMIT 1);
SET @product4 = (SELECT product_id FROM products WHERE product_name = 'Designer Leather Handbag' LIMIT 1);
SET @product5 = (SELECT product_id FROM products WHERE product_name = 'Ceramic Vase Set' LIMIT 1);

-- Insert sample images (using placeholder URLs)
INSERT INTO product_images (product_id, image_url, is_primary, created_at) VALUES
(@product1, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500', 1, NOW()),
(@product2, 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500', 1, NOW()),
(@product3, 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500', 1, NOW()),
(@product4, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500', 1, NOW()),
(@product5, 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=500', 1, NOW());

-- ============================================
-- SUMMARY
-- ============================================

SELECT 
    'Products Added Successfully!' as Status,
    COUNT(*) as Total_Products,
    SUM(CASE WHEN approval_status = 'APPROVED' THEN 1 ELSE 0 END) as Approved,
    SUM(CASE WHEN approval_status = 'PENDING' THEN 1 ELSE 0 END) as Pending,
    SUM(CASE WHEN approval_status = 'REJECTED' THEN 1 ELSE 0 END) as Rejected
FROM products
WHERE supplier_id = @supplier1_id;

-- Show all products
SELECT 
    product_id,
    product_name,
    price,
    stock_quantity,
    approval_status,
    status,
    category_id
FROM products
WHERE supplier_id = @supplier1_id
ORDER BY created_at DESC;
