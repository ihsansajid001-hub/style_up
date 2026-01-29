-- ============================================
-- Import Mock Data from Frontend
-- ============================================

-- First, create a default supplier for all products
INSERT INTO users (email, password, role, status, created_at) 
VALUES ('supplier@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'SUPPLIER', 'ACTIVE', NOW());

SET @supplier_user_id = LAST_INSERT_ID();

INSERT INTO supplier (business_name, contact, user_id, approval_status, approval_date) 
VALUES ('Style Up Official Store', '+1234567890', @supplier_user_id, 'APPROVED', NOW());

SET @supplier_id = LAST_INSERT_ID();

-- Get category IDs
SET @fashion_cat = (SELECT category_id FROM category WHERE category_name = 'Fashion');
SET @paintings_cat = (SELECT category_id FROM category WHERE category_name = 'Paintings');
SET @decorations_cat = (SELECT category_id FROM category WHERE category_name = 'Decorations');
SET @accessories_cat = (SELECT category_id FROM category WHERE category_name = 'Accessories');

-- ============================================
-- FASHION PRODUCTS
-- ============================================
INSERT INTO products (product_name, price, stock_quantity, description, status, approval_status, category_id, supplier_id, color, size, created_at) VALUES
('Elegant Silk Dress', 189.99, 10, 'Luxurious silk dress perfect for elegant occasions', 'ACTIVE', 'APPROVED', @fashion_cat, @supplier_id, 'Black,White,Red,Blue', 'XS,S,M,L,XL', NOW()),
('Classic Wool Coat', 299.99, 5, 'Timeless wool coat for sophisticated style', 'ACTIVE', 'APPROVED', @fashion_cat, @supplier_id, 'Black,Gray,Beige,Brown', 'S,M,L,XL', NOW()),
('Minimalist White Blouse', 79.99, 20, 'Versatile white blouse for any occasion', 'ACTIVE', 'APPROVED', @fashion_cat, @supplier_id, 'White,Black,Pink,Blue', 'XS,S,M,L,XL', NOW()),
('Premium Leather Bag', 249.99, 8, 'Handcrafted leather bag with elegant design', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, 'Black,Brown,Beige', NULL, NOW()),
('Designer Sunglasses', 159.99, 15, 'Stylish sunglasses with UV protection', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, 'Black,Brown,Blue', NULL, NOW()),
('Tailored Blazer', 219.99, 12, 'Professional blazer with perfect fit', 'ACTIVE', 'APPROVED', @fashion_cat, @supplier_id, 'Black,Navy,Gray,Beige', 'S,M,L,XL,XXL', NOW()),
('Cashmere Sweater', 169.99, 7, 'Luxurious cashmere for ultimate comfort', 'ACTIVE', 'APPROVED', @fashion_cat, @supplier_id, 'Beige,Gray,Black,White', 'XS,S,M,L,XL', NOW()),
('Silk Scarf', 89.99, 18, 'Elegant silk scarf with timeless pattern', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, 'Red,Blue,Pink,White', NULL, NOW()),
('Limited Edition Jacket', 349.99, 0, 'Exclusive limited edition designer jacket - SOLD OUT', 'OUT_OF_STOCK', 'APPROVED', @fashion_cat, @supplier_id, NULL, NULL, NOW());

-- ============================================
-- DECORATION PRODUCTS
-- ============================================
INSERT INTO products (product_name, price, stock_quantity, description, status, approval_status, category_id, supplier_id, created_at) VALUES
('Modern Wall Art', 129.99, 14, 'Contemporary art piece for modern spaces', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Ambient Floor Lamp', 179.99, 6, 'Elegant floor lamp with warm lighting', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Ceramic Vase Set', 89.99, 25, 'Handcrafted ceramic vases in neutral tones', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Velvet Accent Chair', 449.99, 3, 'Luxurious velvet chair for elegant interiors', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Geometric Wall Mirror', 159.99, 11, 'Modern geometric mirror design', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Pendant Light Fixture', 199.99, 9, 'Stylish pendant light for dining spaces', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Wooden Coffee Table', 399.99, 4, 'Handcrafted solid wood coffee table', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Macrame Wall Hanging', 79.99, 16, 'Bohemian macrame wall decoration', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW());

-- ============================================
-- ACCESSORY PRODUCTS
-- ============================================
INSERT INTO products (product_name, price, stock_quantity, description, status, approval_status, category_id, supplier_id, created_at) VALUES
('Gold Watch Collection', 349.99, 2, 'Luxury gold-plated timepiece', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, NOW()),
('Leather Wallet Set', 129.99, 10, 'Premium leather wallet with cardholder', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, NOW()),
('Pearl Necklace', 199.99, 6, 'Elegant freshwater pearl necklace', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, NOW()),
('Designer Belt', 159.99, 8, 'Premium leather designer belt', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, NOW()),
('Diamond Earrings', 279.99, 4, 'Stunning diamond stud earrings', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, NOW()),
('Luxury Handbag', 399.99, 3, 'Designer leather handbag', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, NOW()),
('Statement Ring', 149.99, 12, 'Bold statement cocktail ring', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, NOW()),
('Silk Tie Collection', 79.99, 15, 'Premium silk ties in various patterns', 'ACTIVE', 'APPROVED', @accessories_cat, @supplier_id, NOW());

-- ============================================
-- FURNITURE PRODUCTS
-- ============================================
INSERT INTO products (product_name, price, stock_quantity, description, status, approval_status, category_id, supplier_id, created_at) VALUES
('Modern Sectional Sofa', 1299.99, 2, 'Contemporary sectional with plush cushions', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Oak Dining Table', 899.99, 5, 'Solid oak dining table for 6-8 people', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Ergonomic Office Chair', 549.99, 8, 'Premium ergonomic desk chair', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('King Size Bed Frame', 1099.99, 3, 'Luxury upholstered king bed frame', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Bookshelf Cabinet', 459.99, 10, 'Modern bookshelf with storage', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Marble Side Table', 349.99, 6, 'Elegant marble top side table', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Velvet Loveseat', 799.99, 4, 'Luxurious velvet loveseat', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW()),
('Console Table', 429.99, 12, 'Modern entryway console table', 'ACTIVE', 'APPROVED', @decorations_cat, @supplier_id, NOW());

-- ============================================
-- PAINTING PRODUCTS
-- ============================================
INSERT INTO products (product_name, price, stock_quantity, description, status, approval_status, category_id, supplier_id, created_at) VALUES
('Abstract Canvas Art', 299.99, 8, 'Contemporary abstract painting', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Landscape Oil Painting', 449.99, 5, 'Hand-painted landscape on canvas', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Minimalist Line Art', 179.99, 10, 'Modern minimalist line drawing', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Floral Watercolor', 229.99, 7, 'Delicate watercolor floral art', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Geometric Art Print', 159.99, 12, 'Bold geometric pattern print', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Portrait Canvas', 379.99, 3, 'Classic portrait oil painting', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Beach Scene Artwork', 269.99, 9, 'Serene beach landscape painting', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Typography Art', 139.99, 15, 'Inspirational typography canvas', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Golden Horizons', 450.00, 5, 'Abstract painting by Elena Rodriguez - 36" x 48" Acrylic on Canvas', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Ocean Dreams', 320.00, 8, 'Abstract painting by Marcus Chen - 30" x 30" Oil on Canvas', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Midnight Whispers', 280.00, 6, 'Abstract painting by Sophie Laurent - 24" x 36" Mixed Media', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Vibrant Energy', 520.00, 4, 'Abstract painting by Alex Rivera - 40" x 60" Acrylic on Canvas', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Urban Geometry', 380.00, 7, 'Modern painting by David Kim - 30" x 40" Acrylic on Canvas', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Colorful Chaos', 420.00, 5, 'Modern painting by Isabella Martinez - 32" x 32" Oil on Canvas', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Digital Dawn', 350.00, 9, 'Modern painting by Chen Wei - 24" x 36" Digital Print', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW()),
('Serenity', 290.00, 12, 'Minimalist painting by Emma Thompson - 20" x 20" Watercolor', 'ACTIVE', 'APPROVED', @paintings_cat, @supplier_id, NOW());

-- Add product images for first few products
INSERT INTO product_images (product_id, image_url, is_primary, display_order) VALUES
(1, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500', 1, 1),
(2, 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=500', 1, 1),
(3, 'https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=500', 1, 1),
(4, 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=500', 1, 1),
(5, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500', 1, 1),
(6, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500', 1, 1),
(7, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500', 1, 1),
(8, 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=500', 1, 1),
(9, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500', 1, 1),
(10, 'https://images.unsplash.com/photo-1582037928769-181f2644ecb7?w=500', 1, 1);

-- ============================================
-- COMPLETE
-- ============================================
