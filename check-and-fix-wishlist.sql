-- Check and Fix Wishlist Table
USE style_up_db;

-- Show if wishlist table exists
SELECT 'Checking if wishlist table exists...' as status;
SHOW TABLES LIKE 'wishlist';

-- Drop and recreate wishlist table
SELECT 'Dropping old wishlist table if exists...' as status;
DROP TABLE IF EXISTS wishlist;

-- Create wishlist table with proper structure
SELECT 'Creating wishlist table...' as status;
CREATE TABLE wishlist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_wishlist (user_id, product_id),
    INDEX idx_user_id (user_id),
    INDEX idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Verify table structure
SELECT 'Wishlist table structure:' as status;
DESCRIBE wishlist;

-- Show success message
SELECT '✓ Wishlist table created successfully!' as status;
SELECT 'Table has proper 1-to-many relationship with users table' as info;
