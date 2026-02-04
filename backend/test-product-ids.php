<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h2>🔍 All Products in Database</h2>";
    
    $stmt = $db->query("
        SELECT 
            p.product_id,
            p.product_name,
            p.status,
            p.approval_status,
            s.business_name as supplier_name
        FROM products p
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        ORDER BY p.product_id
    ");
    
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($products)) {
        echo "<p style='color: red;'>❌ No products found in database!</p>";
    } else {
        echo "<p style='color: green;'>✅ Found " . count($products) . " products</p>";
        echo "<table border='1' cellpadding='10' style='border-collapse: collapse;'>";
        echo "<tr><th>Product ID</th><th>Product Name</th><th>Status</th><th>Approval Status</th><th>Supplier</th></tr>";
        
        foreach ($products as $product) {
            echo "<tr>";
            echo "<td><strong>" . htmlspecialchars($product['product_id']) . "</strong></td>";
            echo "<td>" . htmlspecialchars($product['product_name']) . "</td>";
            echo "<td>" . htmlspecialchars($product['status']) . "</td>";
            echo "<td>" . htmlspecialchars($product['approval_status']) . "</td>";
            echo "<td>" . htmlspecialchars($product['supplier_name'] ?? 'N/A') . "</td>";
            echo "</tr>";
        }
        
        echo "</table>";
    }
    
    // Check trash table
    echo "<h2>🗑️ Products in Trash</h2>";
    $trashStmt = $db->query("
        SELECT 
            t.trash_id,
            t.product_id,
            p.product_name,
            t.delete_date
        FROM trash t
        LEFT JOIN products p ON t.product_id = p.product_id
        WHERE t.product_id IS NOT NULL
        ORDER BY t.delete_date DESC
    ");
    
    $trashItems = $trashStmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($trashItems)) {
        echo "<p>No products in trash</p>";
    } else {
        echo "<table border='1' cellpadding='10' style='border-collapse: collapse;'>";
        echo "<tr><th>Trash ID</th><th>Product ID</th><th>Product Name</th><th>Deleted Date</th></tr>";
        
        foreach ($trashItems as $item) {
            echo "<tr>";
            echo "<td>" . htmlspecialchars($item['trash_id']) . "</td>";
            echo "<td>" . htmlspecialchars($item['product_id']) . "</td>";
            echo "<td>" . htmlspecialchars($item['product_name'] ?? 'DELETED') . "</td>";
            echo "<td>" . htmlspecialchars($item['delete_date']) . "</td>";
            echo "</tr>";
        }
        
        echo "</table>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error: " . htmlspecialchars($e->getMessage()) . "</p>";
}
?>
