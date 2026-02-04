<?php
error_reporting(0); // Suppress errors for clean output
header('Content-Type: text/plain');

require_once 'config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "Checking Database Tables\n";
    echo "========================\n\n";
    
    // Get all tables
    $stmt = $db->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    echo "Tables in database:\n";
    foreach ($tables as $table) {
        echo "  - $table\n";
    }
    
    echo "\n\nChecking specific tables needed by dashboard:\n";
    $needed = ['users', 'products', 'product', 'orders', 'order', 'category', 'categories'];
    
    foreach ($needed as $table) {
        $stmt = $db->query("SHOW TABLES LIKE '$table'");
        $exists = $stmt->rowCount() > 0;
        echo "  " . ($exists ? "✓" : "✗") . " $table\n";
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
