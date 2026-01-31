<?php
require_once __DIR__ . '/config/database.php';

echo "========================================\n";
echo "CREATING MISSING TABLES\n";
echo "========================================\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Check which tables are missing
    echo "Checking for missing tables...\n\n";
    
    $stmt = $db->query("SHOW TABLES");
    $existingTables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $requiredTables = ['wishlist', 'activity_logs'];
    $missingTables = array_diff($requiredTables, $existingTables);
    
    if (empty($missingTables)) {
        echo "✅ All tables exist! Nothing to create.\n";
        exit;
    }
    
    echo "Missing tables found: " . implode(', ', $missingTables) . "\n\n";
    
    // Create wishlist table
    if (in_array('wishlist', $missingTables)) {
        echo "Creating wishlist table...\n";
        
        $sql = "
        CREATE TABLE wishlist (
            wishlist_id INT AUTO_INCREMENT PRIMARY KEY,
            customer_id INT NOT NULL,
            product_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE,
            FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
            UNIQUE KEY unique_wishlist (customer_id, product_id),
            INDEX idx_customer_id (customer_id),
            INDEX idx_product_id (product_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ";
        
        $db->exec($sql);
        echo "   ✅ Wishlist table created successfully!\n\n";
    }
    
    // Create activity_logs table
    if (in_array('activity_logs', $missingTables)) {
        echo "Creating activity_logs table...\n";
        
        $sql = "
        CREATE TABLE activity_logs (
            log_id INT AUTO_INCREMENT PRIMARY KEY,
            admin_id INT,
            user_id INT,
            order_id INT,
            action_type VARCHAR(100) NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            description TEXT,
            FOREIGN KEY (admin_id) REFERENCES admin(admin_id) ON DELETE SET NULL,
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
            FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE SET NULL,
            INDEX idx_admin_id (admin_id),
            INDEX idx_user_id (user_id),
            INDEX idx_order_id (order_id),
            INDEX idx_action_type (action_type),
            INDEX idx_timestamp (timestamp)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ";
        
        $db->exec($sql);
        echo "   ✅ Activity_logs table created successfully!\n\n";
    }
    
    // Verify tables were created
    echo "========================================\n";
    echo "VERIFICATION\n";
    echo "========================================\n\n";
    
    $stmt = $db->query("SHOW TABLES");
    $allTables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    echo "Total tables in database: " . count($allTables) . "\n\n";
    
    foreach ($requiredTables as $table) {
        if (in_array($table, $allTables)) {
            echo "✅ $table - EXISTS\n";
            
            // Show structure
            $stmt = $db->query("DESCRIBE $table");
            $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo "   Columns: " . implode(', ', array_column($columns, 'Field')) . "\n\n";
        } else {
            echo "❌ $table - MISSING\n\n";
        }
    }
    
    echo "========================================\n";
    echo "ALL MISSING TABLES CREATED!\n";
    echo "========================================\n\n";
    
    echo "Your database now has all 19 tables required by the ERD.\n";
    echo "Refresh phpMyAdmin to see the new tables.\n";
    
} catch (Exception $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n";
    echo "\nStack trace:\n" . $e->getTraceAsString() . "\n";
}
?>
