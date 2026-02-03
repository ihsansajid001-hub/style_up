<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');

try {
    $database = Database::getInstance();
    $db = $database->getConnection();
    
    echo "Checking for extra tables...\n\n";
    
    // Check if cart_items (plural) exists
    $stmt = $db->query("SHOW TABLES LIKE 'cart_items'");
    if ($stmt->rowCount() > 0) {
        echo "Found 'cart_items' table - DELETING...\n";
        $db->exec("DROP TABLE IF EXISTS cart_items");
        echo "✓ Deleted cart_items\n\n";
    } else {
        echo "✓ No 'cart_items' table found (good!)\n\n";
    }
    
    // Check if order_items (plural) exists
    $stmt = $db->query("SHOW TABLES LIKE 'order_items'");
    if ($stmt->rowCount() > 0) {
        echo "Found 'order_items' table - DELETING...\n";
        $db->exec("DROP TABLE IF EXISTS order_items");
        echo "✓ Deleted order_items\n\n";
    } else {
        echo "✓ No 'order_items' table found (good!)\n\n";
    }
    
    // Verify correct tables exist
    echo "Verifying correct tables exist:\n";
    
    $stmt = $db->query("SHOW TABLES LIKE 'cart_item'");
    if ($stmt->rowCount() > 0) {
        echo "✓ cart_item (singular) exists\n";
    } else {
        echo "✗ WARNING: cart_item table missing!\n";
    }
    
    $stmt = $db->query("SHOW TABLES LIKE 'order_item'");
    if ($stmt->rowCount() > 0) {
        echo "✓ order_item (singular) exists\n";
    } else {
        echo "✗ WARNING: order_item table missing!\n";
    }
    
    echo "\n✓ Cleanup complete!\n";
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
