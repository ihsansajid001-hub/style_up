-- Add discount_percentage column to products table
ALTER TABLE products 
ADD COLUMN discount_percentage DECIMAL(5,2) DEFAULT NULL COMMENT 'Discount percentage (0-100)' 
AFTER compare_price;

-- Update existing products to have NULL discount by default
UPDATE products SET discount_percentage = NULL WHERE discount_percentage IS NULL;
