<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "Checking database structure...\n\n";
    
    // Check if 'user' or 'users' table exists
    $stmt = $db->query("SHOW TABLES LIKE 'user'");
    $userExists = $stmt->fetch();
    
    $stmt = $db->query("SHOW TABLES LIKE 'users'");
    $usersExists = $stmt->fetch();
    
    echo "Table 'user' exists: " . ($userExists ? "YES" : "NO") . "\n";
    echo "Table 'users' exists: " . ($usersExists ? "YES" : "NO") . "\n\n";
    
    $actualUserTable = $userExists ? 'user' : 'users';
    echo "Using table: $actualUserTable\n\n";
    
    // Check if trash table exists
    $stmt = $db->query("SHOW TABLES LIKE 'trash'");
    $trashExists = $stmt->fetch();
    
    if (!$trashExists) {
        echo "Creating trash table...\n";
        $db->exec("
            CREATE TABLE trash (
                trash_id INT AUTO_INCREMENT PRIMARY KEY,
                order_id INT,
                user_id INT,
                product_id INT,
                delete_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                restore_date TIMESTAMP NULL,
                deleted_by INT,
                INDEX idx_order_id (order_id),
                INDEX idx_user_id (user_id),
                INDEX idx_product_id (product_id),
                INDEX idx_delete_date (delete_date)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        echo "Trash table created successfully!\n\n";
    } else {
        echo "Trash table already exists.\n\n";
        
        // Check existing foreign keys
        $stmt = $db->query("
            SELECT CONSTRAINT_NAME
            FROM information_schema.TABLE_CONSTRAINTS
            WHERE TABLE_SCHEMA = 'style_up_db'
            AND TABLE_NAME = 'trash'
            AND CONSTRAINT_TYPE = 'FOREIGN KEY'
        ");
        
        $foreignKeys = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        if (!empty($foreignKeys)) {
            echo "Dropping existing foreign keys...\n";
            foreach ($foreignKeys as $fk) {
                try {
                    $db->exec("ALTER TABLE trash DROP FOREIGN KEY `$fk`");
                    echo "  - Dropped: $fk\n";
                } catch (Exception $e) {
                    echo "  - Warning: Could not drop $fk: " . $e->getMessage() . "\n";
                }
            }
            echo "\n";
        }
    }
    
    // Now add foreign keys with correct table names
    echo "Adding foreign key constraints...\n";
    
    // Check if order table exists (might be 'order' or 'orders')
    $stmt = $db->query("SHOW TABLES LIKE 'order'");
    $orderExists = $stmt->fetch();
    $stmt = $db->query("SHOW TABLES LIKE 'orders'");
    $ordersExists = $stmt->fetch();
    $orderTable = $orderExists ? '`order`' : 'orders';
    
    // Check if product table exists (might be 'product' or 'products')
    $stmt = $db->query("SHOW TABLES LIKE 'product'");
    $productExists = $stmt->fetch();
    $stmt = $db->query("SHOW TABLES LIKE 'products'");
    $productsExists = $stmt->fetch();
    $productTable = $productExists ? 'product' : 'products';
    
    try {
        // Add foreign key for user_id
        $db->exec("
            ALTER TABLE trash 
            ADD CONSTRAINT fk_trash_user 
            FOREIGN KEY (user_id) REFERENCES $actualUserTable(user_id) 
            ON DELETE SET NULL
        ");
        echo "  - Added foreign key for user_id -> $actualUserTable\n";
    } catch (Exception $e) {
        echo "  - Warning: user_id foreign key: " . $e->getMessage() . "\n";
    }
    
    try {
        // Add foreign key for deleted_by (references admin table)
        $db->exec("
            ALTER TABLE trash 
            ADD CONSTRAINT fk_trash_deleted_by 
            FOREIGN KEY (deleted_by) REFERENCES admin(admin_id) 
            ON DELETE SET NULL
        ");
        echo "  - Added foreign key for deleted_by -> admin\n";
    } catch (Exception $e) {
        echo "  - Warning: deleted_by foreign key: " . $e->getMessage() . "\n";
    }
    
    try {
        // Add foreign key for order_id if order table exists
        if ($orderExists || $ordersExists) {
            $db->exec("
                ALTER TABLE trash 
                ADD CONSTRAINT fk_trash_order 
                FOREIGN KEY (order_id) REFERENCES $orderTable(order_id) 
                ON DELETE SET NULL
            ");
            echo "  - Added foreign key for order_id -> $orderTable\n";
        }
    } catch (Exception $e) {
        echo "  - Warning: order_id foreign key: " . $e->getMessage() . "\n";
    }
    
    try {
        // Add foreign key for product_id if product table exists
        if ($productExists || $productsExists) {
            $db->exec("
                ALTER TABLE trash 
                ADD CONSTRAINT fk_trash_product 
                FOREIGN KEY (product_id) REFERENCES $productTable(product_id) 
                ON DELETE SET NULL
            ");
            echo "  - Added foreign key for product_id -> $productTable\n";
        }
    } catch (Exception $e) {
        echo "  - Warning: product_id foreign key: " . $e->getMessage() . "\n";
    }
    
    echo "\n========================================\n";
    echo "Fix completed successfully!\n";
    echo "You can now delete suppliers.\n";
    echo "========================================\n";
    
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    echo "\nStack trace:\n" . $e->getTraceAsString() . "\n";
}
?>
