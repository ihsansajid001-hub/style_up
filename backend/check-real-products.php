<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: text/html; charset=utf-8');

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h2>🔍 Checking for Unreal/Corrupted Product Data</h2>";
    echo "<hr>";
    
    // Check all products
    echo "<h3>All Products in Database:</h3>";
    $stmt = $db->query("
        SELECT 
            p.product_id,
            p.product_name,
            p.status,
            p.approval_status,
            p.stock_quantity,
            p.price,
            p.supplier_id,
            s.business_name as supplier_name,
            s.user_id as supplier_user_id,
            p.created_at
        FROM products p
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        ORDER BY p.product_id
    ");
    
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($products)) {
        echo "<p style='color: red;'>❌ No products found in database!</p>";
    } else {
        echo "<p style='color: green;'>✅ Found " . count($products) . " products</p>";
        echo "<table border='1' cellpadding='10' style='border-collapse: collapse; width: 100%;'>";
        echo "<tr style='background: #f0f0f0;'>
                <th>ID</th>
                <th>Name</th>
                <th>Status</th>
                <th>Approval</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Supplier ID</th>
                <th>Supplier Name</th>
                <th>Supplier User ID</th>
                <th>Issues</th>
              </tr>";
        
        foreach ($products as $product) {
            $issues = [];
            
            // Check for corrupted/unreal data
            if (empty($product['supplier_id'])) {
                $issues[] = "No supplier ID";
            }
            if (empty($product['supplier_name'])) {
                $issues[] = "Supplier not found";
            }
            if (empty($product['supplier_user_id'])) {
                $issues[] = "Supplier has no user account";
            }
            if ($product['stock_quantity'] < 0) {
                $issues[] = "Negative stock";
            }
            if ($product['price'] <= 0) {
                $issues[] = "Invalid price";
            }
            if (empty($product['product_name'])) {
                $issues[] = "No product name";
            }
            
            $rowColor = !empty($issues) ? '#ffcccc' : 'white';
            
            echo "<tr style='background: $rowColor;'>";
            echo "<td><strong>" . htmlspecialchars($product['product_id']) . "</strong></td>";
            echo "<td>" . htmlspecialchars($product['product_name']) . "</td>";
            echo "<td>" . htmlspecialchars($product['status']) . "</td>";
            echo "<td>" . htmlspecialchars($product['approval_status']) . "</td>";
            echo "<td>" . htmlspecialchars($product['stock_quantity']) . "</td>";
            echo "<td>$" . htmlspecialchars($product['price']) . "</td>";
            echo "<td>" . htmlspecialchars($product['supplier_id'] ?? 'NULL') . "</td>";
            echo "<td>" . htmlspecialchars($product['supplier_name'] ?? 'NULL') . "</td>";
            echo "<td>" . htmlspecialchars($product['supplier_user_id'] ?? 'NULL') . "</td>";
            echo "<td style='color: red;'>" . (!empty($issues) ? implode(', ', $issues) : '✅ OK') . "</td>";
            echo "</tr>";
        }
        
        echo "</table>";
    }
    
    // Check for orphaned products (products without valid supplier)
    echo "<hr>";
    echo "<h3>🔍 Orphaned Products (No Valid Supplier):</h3>";
    $orphanedStmt = $db->query("
        SELECT 
            p.product_id,
            p.product_name,
            p.supplier_id
        FROM products p
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        WHERE s.supplier_id IS NULL
    ");
    
    $orphaned = $orphanedStmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($orphaned)) {
        echo "<p style='color: green;'>✅ No orphaned products found</p>";
    } else {
        echo "<p style='color: red;'>❌ Found " . count($orphaned) . " orphaned products:</p>";
        echo "<table border='1' cellpadding='10' style='border-collapse: collapse;'>";
        echo "<tr><th>Product ID</th><th>Product Name</th><th>Invalid Supplier ID</th></tr>";
        foreach ($orphaned as $item) {
            echo "<tr>";
            echo "<td>" . htmlspecialchars($item['product_id']) . "</td>";
            echo "<td>" . htmlspecialchars($item['product_name']) . "</td>";
            echo "<td>" . htmlspecialchars($item['supplier_id']) . "</td>";
            echo "</tr>";
        }
        echo "</table>";
        echo "<p><strong>⚠️ These products should be deleted as they have no valid supplier!</strong></p>";
    }
    
    // Check products in trash
    echo "<hr>";
    echo "<h3>🗑️ Products in Trash:</h3>";
    $trashStmt = $db->query("
        SELECT 
            t.trash_id,
            t.product_id,
            p.product_name,
            t.delete_date,
            t.deleted_by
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
        echo "<tr><th>Trash ID</th><th>Product ID</th><th>Product Name</th><th>Deleted Date</th><th>Deleted By</th></tr>";
        foreach ($trashItems as $item) {
            echo "<tr>";
            echo "<td>" . htmlspecialchars($item['trash_id']) . "</td>";
            echo "<td>" . htmlspecialchars($item['product_id']) . "</td>";
            echo "<td>" . htmlspecialchars($item['product_name'] ?? 'DELETED') . "</td>";
            echo "<td>" . htmlspecialchars($item['delete_date']) . "</td>";
            echo "<td>" . htmlspecialchars($item['deleted_by']) . "</td>";
            echo "</tr>";
        }
        echo "</table>";
    }
    
    // Summary
    echo "<hr>";
    echo "<h3>📊 Summary:</h3>";
    echo "<ul>";
    echo "<li><strong>Total Products:</strong> " . count($products) . "</li>";
    echo "<li><strong>Orphaned Products:</strong> " . count($orphaned) . " " . (count($orphaned) > 0 ? "❌" : "✅") . "</li>";
    echo "<li><strong>Products in Trash:</strong> " . count($trashItems) . "</li>";
    echo "</ul>";
    
    if (count($orphaned) > 0) {
        echo "<div style='background: #ffcccc; padding: 15px; border: 2px solid red; margin: 20px 0;'>";
        echo "<h3>⚠️ ACTION REQUIRED:</h3>";
        echo "<p>You have orphaned products (products without valid suppliers). These should be cleaned up.</p>";
        echo "<p><strong>To fix:</strong> Delete these products from the database or assign them to valid suppliers.</p>";
        echo "</div>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error: " . htmlspecialchars($e->getMessage()) . "</p>";
}
?>
