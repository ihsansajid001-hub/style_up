-- ============================================
-- SETUP ADMIN FEATURES DATABASE
-- ============================================
-- This script ensures all tables exist and creates test data

USE styleup_db;

-- ============================================
-- 1. ENSURE CATEGORY TABLE EXISTS
-- ============================================
CREATE TABLE IF NOT EXISTS category (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    category_description TEXT,
    category_image VARCHAR(255),
    parent_id INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES category(category_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 2. ENSURE SUPPLIER TABLE EXISTS
-- ============================================
CREATE TABLE IF NOT EXISTS supplier (
    supplier_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 3. ENSURE PRODUCTS TABLE HAS APPROVAL FIELDS
-- ============================================
-- Check if approval_status column exists, if not add it
SET @dbname = DATABASE();
SET @tablename = 'products';
SET @columnname = 'approval_status';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname)
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD ', @columnname, ' ENUM(''PENDING'', ''APPROVED'', ''REJECTED'') DEFAULT ''PENDING''')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- ============================================
-- 4. INSERT DEFAULT CATEGORIES (IF NOT EXISTS)
-- ============================================
INSERT IGNORE INTO category (category_name, category_description, is_active, sort_order) VALUES
('Fashion', 'Clothing, accessories, and fashion items', TRUE, 1),
('Decorations', 'Home and event decorations', TRUE, 2),
('Paintings', 'Art, paintings, and wall decorations', TRUE, 3),
('Jewelry', 'Jewelry and accessories', TRUE, 4),
('Furniture', 'Home and office furniture', TRUE, 5);

-- ============================================
-- 5. CREATE TEST PENDING SUPPLIER (IF NOT EXISTS)
-- ============================================
-- Create test supplier user if not exists
INSERT IGNORE INTO user (first_name, last_name, email, password, role, created_at) 
VALUES (
    'Test', 
    'Supplier', 
    'testsupplier@styleup.com', 
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: supplier123
    'SUPPLIER', 
    NOW()
);

-- Get the user_id
SET @test_user_id = (SELECT user_id FROM user WHERE email = 'testsupplier@styleup.com');

-- Create test supplier if not exists
INSERT IGNORE INTO supplier (user_id, business_name, contact_person, email, phone, is_verified, created_at) 
VALUES (
    @test_user_id,
    'Test Supplier Co.',
    'Test Supplier',
    'testsupplier@styleup.com',
    '555-0123',
    FALSE,
    NOW()
);

-- ============================================
-- 6. CREATE TEST PENDING PRODUCT (IF NOT EXISTS)
-- ============================================
-- Get supplier_id and category_id
SET @test_supplier_id = (SELECT supplier_id FROM supplier WHERE email = 'testsupplier@styleup.com');
SET @test_category_id = (SELECT category_id FROM category WHERE category_name = 'Fashion' LIMIT 1);

-- Create test pending product
INSERT IGNORE INTO products (
    supplier_id, 
    category_id, 
    name, 
    slug, 
    description, 
    price, 
    quantity, 
    approval_status,
    is_active,
    created_at
) VALUES (
    @test_supplier_id,
    @test_category_id,
    'Test Pending Product',
    'test-pending-product',
    'This is a test product waiting for admin approval. It should appear in the Pending Approval section.',
    99.99,
    10,
    'PENDING',
    FALSE,
    NOW()
);

-- ============================================
-- 7. ENSURE ADMIN ACCOUNT EXISTS
-- ============================================
INSERT IGNORE INTO admin (username, email, password, full_name, created_at) 
VALUES (
    'admin',
    'admin@styleup.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: admin123
    'System Administrator',
    NOW()
);

-- ============================================
-- 8. VERIFICATION QUERIES
-- ============================================
SELECT '==============================================';
SELECT 'DATABASE SETUP COMPLETE';
SELECT '==============================================';
SELECT '';

SELECT 'Categories:' as Info, COUNT(*) as Count FROM category;
SELECT 'Pending Suppliers:' as Info, COUNT(*) as Count FROM supplier WHERE is_verified = FALSE;
SELECT 'Pending Products:' as Info, COUNT(*) as Count FROM products WHERE approval_status = 'PENDING';
SELECT 'Admin Accounts:' as Info, COUNT(*) as Count FROM admin;

SELECT '';
SELECT '==============================================';
SELECT 'LOGIN CREDENTIALS';
SELECT '==============================================';
SELECT 'Admin Email: admin@styleup.com';
SELECT 'Admin Password: admin123';
SELECT '';
SELECT 'Test Supplier Email: testsupplier@styleup.com';
SELECT 'Test Supplier Password: supplier123';
SELECT '==============================================';
