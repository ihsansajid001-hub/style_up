<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: text/html; charset=utf-8');

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h1>TRASH DEBUG</h1>";
    
    // 1. Check trash table
    echo "<h2>1. Items in Trash Table:</h2>";
    $stmt = $db->query("SELECT * FROM trash WHERE restore_date IS NULL ORDER BY delete_date DESC");
    $trashItems = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "<strong>Count: " . count($trashItems) . "</strong><br>";
    echo "<pre>" . print_r($trashItems, true) . "</pre>";
    
    // 2. Check admin table
    echo "<h2>2. Admin Accounts:</h2>";
    $stmt = $db->query("SELECT admin_id, email FROM admin");
    $admins = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "<pre>" . print_r($admins, true) . "</pre>";
    
    // 3. Check inactive products
    echo "<h2>3. Inactive Products:</h2>";
    $stmt = $db->query("SELECT product_id, product_name, status, approval_status FROM products WHERE status = 'INACTIVE'");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "<strong>Count: " . count($products) . "</strong><br>";
    echo "<pre>" . print_r($products, true) . "</pre>";
    
    // 4. Test the exact API query
    echo "<h2>4. Testing API Query (Products):</h2>";
    $sql = "SELECT 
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
    
    $stmt = $db->query($sql);
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "<strong>Count: " . count($result) . "</strong><br>";
    echo "<pre>" . print_r($result, true) . "</pre>";
    
    echo "<h2>✅ If you see items above, the database is working!</h2>";
    echo "<p>If trash is empty, delete a product and refresh this page.</p>";
    
} catch (Exception $e) {
    echo "<h2 style='color:red'>ERROR:</h2>";
    echo "<pre>" . $e->getMessage() . "</pre>";
    echo "<pre>" . $e->getTraceAsString() . "</pre>";
}
?>
