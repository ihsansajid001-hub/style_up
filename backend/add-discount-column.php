<?php
/**
 * Add Discount Column to Products Table
 * Run this script once to add discount_percentage column
 */

require_once __DIR__ . '/config/database.php';

echo "========================================\n";
echo "Adding Discount Column to Products Table\n";
echo "========================================\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if column already exists
    $stmt = $db->query("SHOW COLUMNS FROM products LIKE 'discount_percentage'");
    $columnExists = $stmt->fetch();
    
    if ($columnExists) {
        echo "✓ Column 'discount_percentage' already exists!\n";
        echo "No changes needed.\n";
    } else {
        echo "Adding 'discount_percentage' column...\n";
        
        // Add discount_percentage after price
        $sql = "ALTER TABLE products 
                ADD COLUMN discount_percentage DECIMAL(5,2) DEFAULT NULL 
                COMMENT 'Discount percentage (0-100)' 
                AFTER price";
        
        $db->exec($sql);
        
        echo "✓ Column 'discount_percentage' added successfully!\n";
    }
    
    // Check if original_price column exists (for storing price before discount)
    $stmt = $db->query("SHOW COLUMNS FROM products LIKE 'original_price'");
    $originalPriceExists = $stmt->fetch();
    
    if (!$originalPriceExists) {
        echo "\nAdding 'original_price' column...\n";
        
        $sql = "ALTER TABLE products 
                ADD COLUMN original_price DECIMAL(10,2) DEFAULT NULL 
                COMMENT 'Original price before discount' 
                AFTER price";
        
        $db->exec($sql);
        
        echo "✓ Column 'original_price' added successfully!\n";
    } else {
        echo "✓ Column 'original_price' already exists!\n";
    }
    
    // Verify the column was added
    $stmt = $db->query("DESCRIBE products");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "\n========================================\n";
    echo "Products Table Structure:\n";
    echo "========================================\n";
    
    $discountFound = false;
    foreach ($columns as $column) {
        if ($column['Field'] === 'discount_percentage') {
            echo "✓ discount_percentage: {$column['Type']} (Default: {$column['Default']})\n";
            $discountFound = true;
        }
    }
    
    if ($discountFound) {
        echo "\n========================================\n";
        echo "SUCCESS! Database updated successfully!\n";
        echo "========================================\n";
    } else {
        echo "\n⚠ Warning: Column may not have been added properly.\n";
    }
    
} catch (PDOException $e) {
    echo "\n========================================\n";
    echo "ERROR: " . $e->getMessage() . "\n";
    echo "========================================\n";
    exit(1);
}
?>
