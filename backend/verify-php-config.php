<?php
header('Content-Type: text/plain; charset=utf-8');

echo "PHP Configuration Check\n";
echo "=======================\n\n";

// Check PHP version
echo "PHP Version: " . phpversion() . "\n\n";

// Check if PDO is available
echo "PDO Extension: " . (extension_loaded('pdo') ? "✓ Loaded" : "✗ Not loaded") . "\n";
echo "PDO MySQL Driver: " . (extension_loaded('pdo_mysql') ? "✓ Loaded" : "✗ Not loaded") . "\n";
echo "MySQLi Extension: " . (extension_loaded('mysqli') ? "✓ Loaded" : "✗ Not loaded") . "\n\n";

// Check error display settings
echo "Error Display Settings:\n";
echo "  display_errors: " . ini_get('display_errors') . " (should be 0 or Off)\n";
echo "  error_reporting: " . ini_get('error_reporting') . "\n";
echo "  log_errors: " . ini_get('log_errors') . " (should be 1 or On)\n\n";

// Try to connect to database
echo "Database Connection Test:\n";
try {
    require_once 'config/database.php';
    $db = Database::getInstance()->getConnection();
    echo "  ✓ Database connection successful!\n";
    
    // Test a simple query
    $stmt = $db->query("SELECT DATABASE() as db_name");
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    echo "  ✓ Connected to database: " . $result['db_name'] . "\n";
    
} catch (Exception $e) {
    echo "  ✗ Database connection failed: " . $e->getMessage() . "\n";
}

echo "\n";

// Check if all required tables exist
echo "Database Tables Check:\n";
try {
    $db = Database::getInstance()->getConnection();
    $requiredTables = ['users', 'products', 'orders', 'category', 'order_items', 'cart', 'wishlist'];
    
    foreach ($requiredTables as $table) {
        $stmt = $db->query("SHOW TABLES LIKE '$table'");
        $exists = $stmt->rowCount() > 0;
        echo "  " . ($exists ? "✓" : "✗") . " Table '$table'\n";
    }
} catch (Exception $e) {
    echo "  ✗ Error checking tables: " . $e->getMessage() . "\n";
}

echo "\n=======================\n";
echo "Check complete!\n";
?>
