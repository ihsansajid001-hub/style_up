<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h2>Testing Trash API</h2>";
    
    // Check trash table
    echo "<h3>1. Trash Table Contents:</h3>";
    $stmt = $db->query("SELECT * FROM trash WHERE restore_date IS NULL ORDER BY delete_date DESC");
    $trashItems = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "<pre>";
    print_r($trashItems);
    echo "</pre>";
    echo "Count: " . count($trashItems) . "<br><br>";
    
    // Check products with INACTIVE status
    echo "<h3>2. Inactive Products:</h3>";
    $stmt = $db->query("SELECT product_id, product_name, status, approval_status FROM products WHERE status = 'INACTIVE' OR approval_status = 'REJECTED'");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "<pre>";
    print_r($products);
    echo "</pre>";
    
    // Test the exact query from get-all.php
    echo "<h3>3. Testing Product Query from API:</h3>";
    $productSql = "SELECT 
        t.trash_id,
        t.product_id as item_id,
        'product' as item_type,
        p.product_name as name,
        c.category_name as category,
        t.delete_date,
        a.email as deleted_by_email
    FROM trash t
    LEFT JOIN products p ON t.product_id = p.product_id
    LEFT JOIN category c ON p.category_id = c.category_id
    LEFT JOIN admin a ON t.deleted_by = a.admin_id
    WHERE t.product_id IS NOT NULL AND t.restore_date IS NULL
    ORDER BY t.delete_date DESC";
    
    $stmt = $db->query($productSql);
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "<pre>";
    print_r($result);
    echo "</pre>";
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
    echo "<br>Trace: <pre>" . $e->getTraceAsString() . "</pre>";
}
?>
