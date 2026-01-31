<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "========================================\n";
    echo "Fixing Trash Table Foreign Keys\n";
    echo "========================================\n\n";
    
    // Check current foreign keys on trash table
    $stmt = $db->query("
        SELECT 
            CONSTRAINT_NAME,
            COLUMN_NAME,
            REFERENCED_TABLE_NAME,
            REFERENCED_COLUMN_NAME
        FROM information_schema.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = 'style_up_db'
        AND TABLE_NAME = 'trash'
        AND REFERENCED_TABLE_NAME IS NOT NULL
    ");
    
    $foreignKeys = $stmt->fetchAll();
    
    echo "Current foreign keys:\n";
    foreach ($foreignKeys as $fk) {
        echo "  - {$fk['CONSTRAINT_NAME']}: {$fk['COLUMN_NAME']} -> {$fk['REFERENCED_TABLE_NAME']}.{$fk['REFERENCED_COLUMN_NAME']}\n";
    }
    echo "\n";
    
    // Drop all foreign keys
    echo "Dropping all foreign keys...\n";
    foreach ($foreignKeys as $fk) {
        try {
            $db->exec("ALTER TABLE trash DROP FOREIGN KEY `{$fk['CONSTRAINT_NAME']}`");
            echo "  ✓ Dropped: {$fk['CONSTRAINT_NAME']}\n";
        } catch (Exception $e) {
            echo "  ✗ Failed to drop {$fk['CONSTRAINT_NAME']}: " . $e->getMessage() . "\n";
        }
    }
    echo "\n";
    
    // Add correct foreign keys
    echo "Adding correct foreign keys...\n";
    
    // user_id -> users table
    try {
        $db->exec("
            ALTER TABLE trash 
            ADD CONSTRAINT fk_trash_user 
            FOREIGN KEY (user_id) REFERENCES users(user_id) 
            ON DELETE SET NULL
        ");
        echo "  ✓ Added: user_id -> users(user_id)\n";
    } catch (Exception $e) {
        echo "  ✗ Failed: user_id -> users(user_id): " . $e->getMessage() . "\n";
    }
    
    // deleted_by -> admin table
    try {
        $db->exec("
            ALTER TABLE trash 
            ADD CONSTRAINT fk_trash_deleted_by 
            FOREIGN KEY (deleted_by) REFERENCES admin(admin_id) 
            ON DELETE SET NULL
        ");
        echo "  ✓ Added: deleted_by -> admin(admin_id)\n";
    } catch (Exception $e) {
        echo "  ✗ Failed: deleted_by -> admin(admin_id): " . $e->getMessage() . "\n";
    }
    
    // order_id -> order table (check if it exists)
    $stmt = $db->query("SHOW TABLES LIKE 'order'");
    if ($stmt->fetch()) {
        try {
            $db->exec("
                ALTER TABLE trash 
                ADD CONSTRAINT fk_trash_order 
                FOREIGN KEY (order_id) REFERENCES `order`(order_id) 
                ON DELETE SET NULL
            ");
            echo "  ✓ Added: order_id -> order(order_id)\n";
        } catch (Exception $e) {
            echo "  ✗ Failed: order_id -> order(order_id): " . $e->getMessage() . "\n";
        }
    }
    
    // product_id -> products table (check if it exists)
    $stmt = $db->query("SHOW TABLES LIKE 'products'");
    if ($stmt->fetch()) {
        try {
            $db->exec("
                ALTER TABLE trash 
                ADD CONSTRAINT fk_trash_product 
                FOREIGN KEY (product_id) REFERENCES products(product_id) 
                ON DELETE SET NULL
            ");
            echo "  ✓ Added: product_id -> products(product_id)\n";
        } catch (Exception $e) {
            echo "  ✗ Failed: product_id -> products(product_id): " . $e->getMessage() . "\n";
        }
    }
    
    echo "\n========================================\n";
    echo "Fix completed!\n";
    echo "========================================\n";
    
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
?>
