<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if orders table exists and what columns it has
    $stmt = $db->query("SHOW TABLES LIKE 'orders'");
    $ordersTableExists = $stmt->rowCount() > 0;
    
    echo "Orders table exists: " . ($ordersTableExists ? 'YES' : 'NO') . "\n\n";
    
    if ($ordersTableExists) {
        // Show table structure
        echo "Orders table structure:\n";
        $stmt = $db->query("DESCRIBE orders");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
        print_r($columns);
        
        echo "\n\nAll orders in database:\n";
        $stmt = $db->query("SELECT * FROM orders ORDER BY created_at DESC LIMIT 5");
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
        print_r($orders);
        
        echo "\n\nTotal orders count: ";
        $stmt = $db->query("SELECT COUNT(*) as count FROM orders");
        $count = $stmt->fetch(PDO::FETCH_ASSOC);
        echo $count['count'] . "\n";
    }
    
    // Check customer table
    echo "\n\nCustomer records:\n";
    $stmt = $db->query("SELECT customer_id, user_id FROM customer LIMIT 5");
    $customers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    print_r($customers);
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString();
}
?>
