<?php
header('Content-Type: text/html; charset=utf-8');
require_once __DIR__ . '/config/database.php';

echo "<!DOCTYPE html><html><head><title>Database Setup</title>";
echo "<style>body{font-family:monospace;padding:20px;background:#1e1e1e;color:#00ff00;}";
echo "h1{color:#00ff00;} .success{color:#00ff00;} .error{color:#ff0000;}</style></head><body>";
echo "<h1>🚀 Style Up Database Setup</h1>";
echo "<pre>";

try {
    $database = new Database();
    $conn = $database->getConnection();
    
    echo "<span class='success'>✓ Connected to MySQL</span>\n";
    echo "<span class='success'>✓ Database: " . DB_NAME . "</span>\n\n";
    
    echo "=== DROPPING OLD TABLES ===\n";
    $tables = ['reviews', 'wishlist', 'activity_logs', 'notifications', 'order_items', 'orders', 
               'products', 'categories', 'suppliers', 'users'];
    
    foreach ($tables as $table) {
        try {
            $conn->exec("DROP TABLE IF EXISTS `$table`");
            echo "✓ Dropped: $table\n";
        } catch (Exception $e) {
            echo "⚠ Skip: $table\n";
        }
    }
    
    echo "\n=== CREATING TABLES ===\n\n";
    
    // 1. Users Table
    echo "Creating users table...\n";
    $conn->exec("
        CREATE TABLE users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            first_name VARCHAR(100) NOT NULL,
            last_name VARCHAR(100) NOT NULL,
            phone VARCHAR(20),
            role ENUM('USER', 'SUPPLIER', 'ADMIN') DEFAULT 'USER',
            status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') DEFAULT 'ACTIVE',
            avatar VARCHAR(255),
            address TEXT,
            city VARCHAR(100),
            state VARCHAR(100),
            zip_code VARCHAR(20),
            country VARCHAR(100) DEFAULT 'USA',
            email_verified BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            last_login TIMESTAMP NULL,
            INDEX idx_email (email),
            INDEX idx_role (role),
            INDEX idx_status (status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: users</span>\n";
    
    // 2. Suppliers Table
    echo "Creating suppliers table...\n";
    $conn->exec("
        CREATE TABLE suppliers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            business_name VARCHAR(255) NOT NULL,
            business_type VARCHAR(100),
            tax_id VARCHAR(50),
            business_address TEXT,
            business_phone VARCHAR(20),
            business_email VARCHAR(255),
            website VARCHAR(255),
            approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
            approved_by INT NULL,
            approved_at TIMESTAMP NULL,
            rejection_reason TEXT,
            rating DECIMAL(3,2) DEFAULT 0.00,
            total_sales DECIMAL(10,2) DEFAULT 0.00,
            commission_rate DECIMAL(5,2) DEFAULT 10.00,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
            INDEX idx_approval_status (approval_status),
            INDEX idx_user_id (user_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: suppliers</span>\n";
    
    // 3. Categories Table
    echo "Creating categories table...\n";
    $conn->exec("
        CREATE TABLE categories (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL UNIQUE,
            slug VARCHAR(100) NOT NULL UNIQUE,
            description TEXT,
            parent_id INT NULL,
            image VARCHAR(255),
            is_active BOOLEAN DEFAULT TRUE,
            sort_order INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
            INDEX idx_slug (slug),
            INDEX idx_parent_id (parent_id),
            INDEX idx_is_active (is_active)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: categories</span>\n";
    
    // 4. Products Table
    echo "Creating products table...\n";
    $conn->exec("
        CREATE TABLE products (
            id INT AUTO_INCREMENT PRIMARY KEY,
            supplier_id INT NOT NULL,
            category_id INT NOT NULL,
            name VARCHAR(255) NOT NULL,
            slug VARCHAR(255) NOT NULL UNIQUE,
            description TEXT,
            short_description VARCHAR(500),
            price DECIMAL(10,2) NOT NULL,
            compare_price DECIMAL(10,2),
            cost_price DECIMAL(10,2),
            sku VARCHAR(100) UNIQUE,
            barcode VARCHAR(100),
            quantity INT DEFAULT 0,
            low_stock_threshold INT DEFAULT 10,
            weight DECIMAL(8,2),
            dimensions VARCHAR(100),
            main_image VARCHAR(255),
            gallery JSON,
            tags JSON,
            is_featured BOOLEAN DEFAULT FALSE,
            is_active BOOLEAN DEFAULT TRUE,
            approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
            approved_by INT NULL,
            approved_at TIMESTAMP NULL,
            rejection_reason TEXT,
            views INT DEFAULT 0,
            sales_count INT DEFAULT 0,
            rating DECIMAL(3,2) DEFAULT 0.00,
            review_count INT DEFAULT 0,
            meta_title VARCHAR(255),
            meta_description TEXT,
            meta_keywords VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE,
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
            FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
            INDEX idx_slug (slug),
            INDEX idx_supplier_id (supplier_id),
            INDEX idx_category_id (category_id),
            INDEX idx_approval_status (approval_status),
            INDEX idx_is_active (is_active),
            INDEX idx_price (price),
            FULLTEXT idx_search (name, description, tags)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: products</span>\n";
    
    // 5. Orders Table
    echo "Creating orders table...\n";
    $conn->exec("
        CREATE TABLE orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_number VARCHAR(50) NOT NULL UNIQUE,
            user_id INT NOT NULL,
            status ENUM('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED') DEFAULT 'PENDING',
            payment_status ENUM('PENDING', 'PAID', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
            payment_method VARCHAR(50),
            payment_id VARCHAR(255),
            subtotal DECIMAL(10,2) NOT NULL,
            tax DECIMAL(10,2) DEFAULT 0.00,
            shipping_cost DECIMAL(10,2) DEFAULT 0.00,
            discount DECIMAL(10,2) DEFAULT 0.00,
            total DECIMAL(10,2) NOT NULL,
            currency VARCHAR(3) DEFAULT 'USD',
            shipping_address JSON,
            billing_address JSON,
            tracking_number VARCHAR(100),
            carrier VARCHAR(100),
            notes TEXT,
            customer_notes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            shipped_at TIMESTAMP NULL,
            delivered_at TIMESTAMP NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            INDEX idx_order_number (order_number),
            INDEX idx_user_id (user_id),
            INDEX idx_status (status),
            INDEX idx_payment_status (payment_status),
            INDEX idx_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: orders</span>\n";
    
    // 6. Order Items Table
    echo "Creating order_items table...\n";
    $conn->exec("
        CREATE TABLE order_items (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_id INT NOT NULL,
            product_id INT NOT NULL,
            supplier_id INT NOT NULL,
            product_name VARCHAR(255) NOT NULL,
            product_sku VARCHAR(100),
            quantity INT NOT NULL,
            price DECIMAL(10,2) NOT NULL,
            subtotal DECIMAL(10,2) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
            FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE RESTRICT,
            INDEX idx_order_id (order_id),
            INDEX idx_product_id (product_id),
            INDEX idx_supplier_id (supplier_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: order_items</span>\n";
    
    // 7. Reviews Table
    echo "Creating reviews table...\n";
    $conn->exec("
        CREATE TABLE reviews (
            id INT AUTO_INCREMENT PRIMARY KEY,
            product_id INT NOT NULL,
            user_id INT NOT NULL,
            order_id INT NULL,
            rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
            title VARCHAR(255),
            comment TEXT,
            is_verified BOOLEAN DEFAULT FALSE,
            is_approved BOOLEAN DEFAULT FALSE,
            helpful_count INT DEFAULT 0,
            images JSON,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
            INDEX idx_product_id (product_id),
            INDEX idx_user_id (user_id),
            INDEX idx_rating (rating),
            INDEX idx_is_approved (is_approved)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: reviews</span>\n";
    
    // 8. Wishlist Table
    echo "Creating wishlist table...\n";
    $conn->exec("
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: wishlist</span>\n";
    
    // 9. Activity Logs Table
    echo "Creating activity_logs table...\n";
    $conn->exec("
        CREATE TABLE activity_logs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NULL,
            action VARCHAR(100) NOT NULL,
            entity_type VARCHAR(50),
            entity_id INT,
            description TEXT,
            ip_address VARCHAR(45),
            user_agent TEXT,
            metadata JSON,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
            INDEX idx_user_id (user_id),
            INDEX idx_action (action),
            INDEX idx_entity (entity_type, entity_id),
            INDEX idx_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: activity_logs</span>\n";
    
    // 10. Notifications Table
    echo "Creating notifications table...\n";
    $conn->exec("
        CREATE TABLE notifications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            type VARCHAR(50) NOT NULL,
            title VARCHAR(255) NOT NULL,
            message TEXT NOT NULL,
            link VARCHAR(255),
            is_read BOOLEAN DEFAULT FALSE,
            metadata JSON,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            read_at TIMESTAMP NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id),
            INDEX idx_is_read (is_read),
            INDEX idx_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "<span class='success'>✓ Created: notifications</span>\n";
    
    echo "\n=== INSERTING DEMO DATA ===\n\n";
    
    // Insert demo users
    $adminPass = password_hash('Admin@123', PASSWORD_DEFAULT);
    $userPass = password_hash('password123', PASSWORD_DEFAULT);
    $supplierPass = password_hash('password123', PASSWORD_DEFAULT);
    
    $conn->exec("
        INSERT INTO users (email, password, first_name, last_name, phone, role, status, email_verified) VALUES
        ('admin@styleup.com', '$adminPass', 'Admin', 'User', '1234567890', 'ADMIN', 'ACTIVE', TRUE),
        ('user@styleup.com', '$userPass', 'Demo', 'Customer', '1234567891', 'USER', 'ACTIVE', TRUE),
        ('supplier@styleup.com', '$supplierPass', 'Demo', 'Supplier', '1234567892', 'SUPPLIER', 'ACTIVE', TRUE)
    ");
    echo "<span class='success'>✓ Inserted 3 demo users</span>\n";
    
    // Insert supplier
    $conn->exec("
        INSERT INTO suppliers (user_id, business_name, business_type, business_email, approval_status, rating) 
        VALUES (3, 'Style Up Supplier Co.', 'Fashion & Decor', 'supplier@styleup.com', 'APPROVED', 5.00)
    ");
    echo "<span class='success'>✓ Inserted demo supplier</span>\n";
    
    // Insert categories
    $conn->exec("
        INSERT INTO categories (name, slug, description, is_active, sort_order) VALUES
        ('Fashion', 'fashion', 'Fashion and clothing items', TRUE, 1),
        ('Decorations', 'decorations', 'Home decorations and accessories', TRUE, 2),
        ('Furniture', 'furniture', 'Home and office furniture', TRUE, 3),
        ('Accessories', 'accessories', 'Fashion accessories', TRUE, 4),
        ('Paintings', 'paintings', 'Art and paintings', TRUE, 5)
    ");
    echo "<span class='success'>✓ Inserted 5 categories</span>\n";
    
    echo "\n<span class='success'>========================================</span>\n";
    echo "<span class='success'>✓ DATABASE SETUP COMPLETE!</span>\n";
    echo "<span class='success'>========================================</span>\n\n";
    
    echo "📊 <strong>Database Summary:</strong>\n";
    echo "   Database: style_up_db\n";
    echo "   Tables: 10\n";
    echo "   Demo Users: 3\n";
    echo "   Categories: 5\n\n";
    
    echo "👤 <strong>Demo Accounts:</strong>\n";
    echo "   Admin:    admin@styleup.com / Admin@123\n";
    echo "   User:     user@styleup.com / password123\n";
    echo "   Supplier: supplier@styleup.com / password123\n\n";
    
    echo "🔗 <strong>Next Steps:</strong>\n";
    echo "   1. Test connection: http://localhost/styleup-api/test-connection.php\n";
    echo "   2. Update frontend .env: VITE_USE_REAL_API=true\n";
    echo "   3. Restart frontend: npm run dev\n";
    
} catch (Exception $e) {
    echo "\n<span class='error'>❌ ERROR: " . $e->getMessage() . "</span>\n";
    echo "<span class='error'>" . $e->getTraceAsString() . "</span>";
}

echo "</pre></body></html>";
?>
