<?php
header('Content-Type: text/html; charset=utf-8');
require_once __DIR__ . '/config/database.php';

echo "<h1>Database Repair & Table Creation</h1>";
echo "<pre>";

try {
    $database = new Database();
    $conn = $database->getConnection();
    
    echo "✓ Connected to database: " . DB_NAME . "\n\n";
    
    // Drop existing tables if they exist
    echo "=== Dropping existing tables ===\n";
    $tables = ['admin_actions', 'admin', 'cart_item', 'cart', 'order_item', 'order', 'payment', 
               'product_images', 'products', 'notifications', 'user_activity', 'user_address', 
               'user', 'category', 'supplier'];
    
    foreach ($tables as $table) {
        try {
            $conn->exec("DROP TABLE IF EXISTS `$table`");
            echo "✓ Dropped table: $table\n";
        } catch (Exception $e) {
            echo "⚠ Could not drop $table: " . $e->getMessage() . "\n";
        }
    }
    
    echo "\n=== Creating tables ===\n\n";
    
    // Create user table
    $conn->exec("
        CREATE TABLE `user` (
            `user_id` INT AUTO_INCREMENT PRIMARY KEY,
            `username` VARCHAR(50) NOT NULL UNIQUE,
            `email` VARCHAR(100) NOT NULL UNIQUE,
            `password` VARCHAR(255) NOT NULL,
            `full_name` VARCHAR(100),
            `phone` VARCHAR(20),
            `role` ENUM('customer', 'supplier', 'admin') DEFAULT 'customer',
            `status` ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_email (email),
            INDEX idx_username (username),
            INDEX idx_role (role)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: user\n";
    
    // Create admin table
    $conn->exec("
        CREATE TABLE `admin` (
            `admin_id` INT AUTO_INCREMENT PRIMARY KEY,
            `user_id` INT NOT NULL,
            `admin_level` ENUM('super_admin', 'admin', 'moderator') DEFAULT 'admin',
            `permissions` JSON,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: admin\n";
    
    // Create supplier table
    $conn->exec("
        CREATE TABLE `supplier` (
            `supplier_id` INT AUTO_INCREMENT PRIMARY KEY,
            `user_id` INT NOT NULL,
            `business_name` VARCHAR(200) NOT NULL,
            `business_type` VARCHAR(100),
            `tax_id` VARCHAR(50),
            `business_address` TEXT,
            `business_phone` VARCHAR(20),
            `business_email` VARCHAR(100),
            `approval_status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
            `rating` DECIMAL(3,2) DEFAULT 0.00,
            `total_sales` DECIMAL(12,2) DEFAULT 0.00,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id),
            INDEX idx_approval_status (approval_status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: supplier\n";
    
    // Create category table
    $conn->exec("
        CREATE TABLE `category` (
            `category_id` INT AUTO_INCREMENT PRIMARY KEY,
            `name` VARCHAR(100) NOT NULL UNIQUE,
            `slug` VARCHAR(100) NOT NULL UNIQUE,
            `description` TEXT,
            `parent_id` INT NULL,
            `image` VARCHAR(255),
            `is_active` BOOLEAN DEFAULT TRUE,
            `sort_order` INT DEFAULT 0,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (parent_id) REFERENCES category(category_id) ON DELETE SET NULL,
            INDEX idx_slug (slug),
            INDEX idx_parent_id (parent_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: category\n";
    
    // Create products table
    $conn->exec("
        CREATE TABLE `products` (
            `product_id` INT AUTO_INCREMENT PRIMARY KEY,
            `supplier_id` INT NOT NULL,
            `category_id` INT NOT NULL,
            `name` VARCHAR(255) NOT NULL,
            `slug` VARCHAR(255) NOT NULL UNIQUE,
            `description` TEXT,
            `price` DECIMAL(10,2) NOT NULL,
            `compare_price` DECIMAL(10,2),
            `sku` VARCHAR(100) UNIQUE,
            `stock_quantity` INT DEFAULT 0,
            `low_stock_threshold` INT DEFAULT 10,
            `main_image` VARCHAR(255),
            `is_featured` BOOLEAN DEFAULT FALSE,
            `is_active` BOOLEAN DEFAULT TRUE,
            `approval_status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
            `views` INT DEFAULT 0,
            `sales_count` INT DEFAULT 0,
            `rating` DECIMAL(3,2) DEFAULT 0.00,
            `review_count` INT DEFAULT 0,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (supplier_id) REFERENCES supplier(supplier_id) ON DELETE CASCADE,
            FOREIGN KEY (category_id) REFERENCES category(category_id) ON DELETE RESTRICT,
            INDEX idx_slug (slug),
            INDEX idx_supplier_id (supplier_id),
            INDEX idx_category_id (category_id),
            INDEX idx_approval_status (approval_status),
            FULLTEXT idx_search (name, description)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: products\n";
    
    // Create product_images table
    $conn->exec("
        CREATE TABLE `product_images` (
            `image_id` INT AUTO_INCREMENT PRIMARY KEY,
            `product_id` INT NOT NULL,
            `image_url` VARCHAR(255) NOT NULL,
            `is_primary` BOOLEAN DEFAULT FALSE,
            `sort_order` INT DEFAULT 0,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
            INDEX idx_product_id (product_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: product_images\n";
    
    // Create user_address table
    $conn->exec("
        CREATE TABLE `user_address` (
            `address_id` INT AUTO_INCREMENT PRIMARY KEY,
            `user_id` INT NOT NULL,
            `address_type` ENUM('shipping', 'billing', 'both') DEFAULT 'shipping',
            `full_name` VARCHAR(100),
            `phone` VARCHAR(20),
            `address_line1` VARCHAR(255) NOT NULL,
            `address_line2` VARCHAR(255),
            `city` VARCHAR(100) NOT NULL,
            `state` VARCHAR(100),
            `zip_code` VARCHAR(20) NOT NULL,
            `country` VARCHAR(100) DEFAULT 'USA',
            `is_default` BOOLEAN DEFAULT FALSE,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: user_address\n";
    
    // Create order table
    $conn->exec("
        CREATE TABLE `order` (
            `order_id` INT AUTO_INCREMENT PRIMARY KEY,
            `order_number` VARCHAR(50) NOT NULL UNIQUE,
            `user_id` INT NOT NULL,
            `status` ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') DEFAULT 'pending',
            `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
            `payment_method` VARCHAR(50),
            `subtotal` DECIMAL(10,2) NOT NULL,
            `tax` DECIMAL(10,2) DEFAULT 0.00,
            `shipping_cost` DECIMAL(10,2) DEFAULT 0.00,
            `discount` DECIMAL(10,2) DEFAULT 0.00,
            `total` DECIMAL(10,2) NOT NULL,
            `shipping_address` JSON,
            `billing_address` JSON,
            `tracking_number` VARCHAR(100),
            `notes` TEXT,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE,
            INDEX idx_order_number (order_number),
            INDEX idx_user_id (user_id),
            INDEX idx_status (status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: order\n";
    
    // Create order_item table
    $conn->exec("
        CREATE TABLE `order_item` (
            `order_item_id` INT AUTO_INCREMENT PRIMARY KEY,
            `order_id` INT NOT NULL,
            `product_id` INT NOT NULL,
            `supplier_id` INT NOT NULL,
            `product_name` VARCHAR(255) NOT NULL,
            `product_sku` VARCHAR(100),
            `quantity` INT NOT NULL,
            `price` DECIMAL(10,2) NOT NULL,
            `subtotal` DECIMAL(10,2) NOT NULL,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (order_id) REFERENCES `order`(order_id) ON DELETE CASCADE,
            FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE RESTRICT,
            FOREIGN KEY (supplier_id) REFERENCES supplier(supplier_id) ON DELETE RESTRICT,
            INDEX idx_order_id (order_id),
            INDEX idx_product_id (product_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: order_item\n";
    
    // Create payment table
    $conn->exec("
        CREATE TABLE `payment` (
            `payment_id` INT AUTO_INCREMENT PRIMARY KEY,
            `order_id` INT NOT NULL,
            `payment_method` VARCHAR(50) NOT NULL,
            `payment_status` ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
            `amount` DECIMAL(10,2) NOT NULL,
            `transaction_id` VARCHAR(255),
            `payment_details` JSON,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (order_id) REFERENCES `order`(order_id) ON DELETE CASCADE,
            INDEX idx_order_id (order_id),
            INDEX idx_transaction_id (transaction_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: payment\n";
    
    // Create cart table
    $conn->exec("
        CREATE TABLE `cart` (
            `cart_id` INT AUTO_INCREMENT PRIMARY KEY,
            `user_id` INT NOT NULL,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: cart\n";
    
    // Create cart_item table
    $conn->exec("
        CREATE TABLE `cart_item` (
            `cart_item_id` INT AUTO_INCREMENT PRIMARY KEY,
            `cart_id` INT NOT NULL,
            `product_id` INT NOT NULL,
            `quantity` INT NOT NULL DEFAULT 1,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (cart_id) REFERENCES cart(cart_id) ON DELETE CASCADE,
            FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
            INDEX idx_cart_id (cart_id),
            INDEX idx_product_id (product_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: cart_item\n";
    
    // Create notifications table
    $conn->exec("
        CREATE TABLE `notifications` (
            `notification_id` INT AUTO_INCREMENT PRIMARY KEY,
            `user_id` INT NOT NULL,
            `type` VARCHAR(50) NOT NULL,
            `title` VARCHAR(255) NOT NULL,
            `message` TEXT NOT NULL,
            `link` VARCHAR(255),
            `is_read` BOOLEAN DEFAULT FALSE,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `read_at` TIMESTAMP NULL,
            FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id),
            INDEX idx_is_read (is_read)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: notifications\n";
    
    // Create user_activity table
    $conn->exec("
        CREATE TABLE `user_activity` (
            `activity_id` INT AUTO_INCREMENT PRIMARY KEY,
            `user_id` INT NULL,
            `action` VARCHAR(100) NOT NULL,
            `entity_type` VARCHAR(50),
            `entity_id` INT,
            `description` TEXT,
            `ip_address` VARCHAR(45),
            `user_agent` TEXT,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE SET NULL,
            INDEX idx_user_id (user_id),
            INDEX idx_action (action),
            INDEX idx_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: user_activity\n";
    
    // Create admin_actions table
    $conn->exec("
        CREATE TABLE `admin_actions` (
            `action_id` INT AUTO_INCREMENT PRIMARY KEY,
            `admin_id` INT NOT NULL,
            `action_type` VARCHAR(100) NOT NULL,
            `target_type` VARCHAR(50),
            `target_id` INT,
            `description` TEXT,
            `ip_address` VARCHAR(45),
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (admin_id) REFERENCES admin(admin_id) ON DELETE CASCADE,
            INDEX idx_admin_id (admin_id),
            INDEX idx_action_type (action_type)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "✓ Created table: admin_actions\n";
    
    echo "\n=== Inserting demo data ===\n\n";
    
    // Insert demo users
    $conn->exec("
        INSERT INTO `user` (username, email, password, full_name, phone, role, status) VALUES
        ('admin', 'admin@styleup.com', '" . password_hash('admin123', PASSWORD_DEFAULT) . "', 'Admin User', '1234567890', 'admin', 'active'),
        ('supplier1', 'supplier@styleup.com', '" . password_hash('password123', PASSWORD_DEFAULT) . "', 'Demo Supplier', '1234567891', 'supplier', 'active'),
        ('customer1', 'user@styleup.com', '" . password_hash('password123', PASSWORD_DEFAULT) . "', 'Demo Customer', '1234567892', 'customer', 'active')
    ");
    echo "✓ Inserted demo users\n";
    
    // Insert admin
    $conn->exec("INSERT INTO admin (user_id, admin_level) VALUES (1, 'super_admin')");
    echo "✓ Inserted admin\n";
    
    // Insert supplier
    $conn->exec("
        INSERT INTO supplier (user_id, business_name, business_type, approval_status) 
        VALUES (2, 'Style Up Supplier Co.', 'Fashion & Decor', 'approved')
    ");
    echo "✓ Inserted supplier\n";
    
    // Insert categories
    $conn->exec("
        INSERT INTO category (name, slug, description, is_active) VALUES
        ('Fashion', 'fashion', 'Fashion and clothing items', TRUE),
        ('Decorations', 'decorations', 'Home decorations and accessories', TRUE),
        ('Furniture', 'furniture', 'Home and office furniture', TRUE),
        ('Accessories', 'accessories', 'Fashion accessories', TRUE),
        ('Paintings', 'paintings', 'Art and paintings', TRUE)
    ");
    echo "✓ Inserted categories\n";
    
    echo "\n=== Database setup complete! ===\n";
    echo "\n✓ All tables created successfully\n";
    echo "✓ Demo data inserted\n\n";
    
    echo "Demo Accounts:\n";
    echo "- Admin: admin@styleup.com / admin123\n";
    echo "- Supplier: supplier@styleup.com / password123\n";
    echo "- Customer: user@styleup.com / password123\n";
    
} catch (Exception $e) {
    echo "\n❌ Error: " . $e->getMessage() . "\n";
    echo "\nStack trace:\n" . $e->getTraceAsString();
}

echo "</pre>";
?>
