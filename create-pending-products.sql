-- Create some pending products for testing the approval workflow

INSERT INTO products (
    supplier_id, 
    category_id, 
    product_name, 
    price, 
    stock_quantity, 
    description, 
    status, 
    approval_status,
    created_at
) VALUES 
(
    1, 
    1, 
    'Elegant Evening Dress', 
    299.99, 
    15, 
    'Beautiful evening dress perfect for special occasions', 
    'ACTIVE', 
    'PENDING',
    NOW()
),
(
    1, 
    2, 
    'Abstract Canvas Art', 
    149.99, 
    8, 
    'Modern abstract painting on canvas', 
    'ACTIVE', 
    'PENDING',
    NOW()
),
(
    1, 
    3, 
    'Vintage Table Lamp', 
    89.99, 
    12, 
    'Stylish vintage-inspired table lamp', 
    'ACTIVE', 
    'PENDING',
    NOW()
);

-- Add images for these products
SET @dress_id = (SELECT product_id FROM products WHERE product_name = 'Elegant Evening Dress' ORDER BY created_at DESC LIMIT 1);
SET @art_id = (SELECT product_id FROM products WHERE product_name = 'Abstract Canvas Art' ORDER BY created_at DESC LIMIT 1);
SET @lamp_id = (SELECT product_id FROM products WHERE product_name = 'Vintage Table Lamp' ORDER BY created_at DESC LIMIT 1);

INSERT INTO product_images (product_id, image_url, is_primary) VALUES
(@dress_id, 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500', 1),
(@art_id, 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=500', 1),
(@lamp_id, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500', 1);

SELECT 'Pending products created successfully!' as message;
SELECT product_id, product_name, approval_status FROM products WHERE approval_status = 'PENDING';
