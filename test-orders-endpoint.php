<?php
// Quick test of the orders endpoint
require_once 'backend/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    // Test the exact query from get-customer-orders.php
    $customer_id = 1;
    
    echo "Testing orders query...\n\n";
    
    $sql = "SELECT 
                o.order_id,
                o.order_number,
                o.order_date,
                o.total_amount,
                o.status,
                o.shipping_method,
                o.created_at,
                o.customer_id,
                o.address_id
            FROM orders o
            WHERE o.customer_id = :customer_id
            ORDER BY o.created_at DESC";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':customer_id', $customer_id);
    $stmt->execute();
    
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Found " . count($orders) . " orders\n\n";
    
    foreach ($orders as $order) {
        echo "Order: " . $order['order_number'] . "\n";
        
        // Test items query
        $itemsSql = "SELECT 
                        oi.order_item_id,
                        oi.quantity,
                        oi.price,
                        oi.product_id,
                        p.product_name,
                        p.description,
                        pi.image_url
                     FROM order_item oi
                     LEFT JOIN products p ON oi.product_id = p.product_id
                     LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = 1
                     WHERE oi.order_id = :order_id";
        
        $itemsStmt = $db->prepare($itemsSql);
        $itemsStmt->bindParam(':order_id', $order['order_id']);
        $itemsStmt->execute();
        
        $items = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);
        echo "  Items: " . count($items) . "\n";
        
        foreach ($items as $item) {
            echo "    - " . $item['product_name'] . " (x" . $item['quantity'] . ")\n";
        }
        echo "\n";
    }
    
    echo "✅ All queries work!\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>
