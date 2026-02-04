<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: text/html; charset=utf-8');

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h2>🔧 Cleaning Corrupted/Unreal Product Data</h2>";
    echo "<hr>";
    
    // Start transaction
    $db->beginTransaction();
    
    // 1. Find orphaned products
    echo "<h3>Step 1: Finding orphaned products...</h3>";
    $stmt = $db->query("
        SELECT p.product_id, p.product_name, p.supplier_id
        FROM products p
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        WHERE s.supplier_id IS NULL
    ");
    $orphaned = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($orphaned)) {
        echo "<p style='color: green;'>✅ No orphaned products found</p>";
    } else {
        echo "<p style='color: orange;'>⚠️ Found " . count($orphaned) . " orphaned products:</p>";
        echo "<ul>";
        foreach ($orphaned as $product) {
            echo "<li>ID: {$product['product_id']} - {$product['product_name']} (Invalid Supplier ID: {$product['supplier_id']})</li>";
        }
        echo "</ul>";
        
        // Delete orphaned products
        echo "<p>Deleting orphaned products...</p>";
        $deleteStmt = $db->prepare("
            DELETE p FROM products p
            LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
            WHERE s.supplier_id IS NULL
        ");
        $deleteStmt->execute();
        echo "<p style='color: green;'>✅ Deleted " . $deleteStmt->rowCount() . " orphaned products</p>";
    }
    
    // 2. Clean up product_images for deleted products
    echo "<hr>";
    echo "<h3>Step 2: Cleaning orphaned product images...</h3>";
    $imgStmt = $db->query("
        SELECT pi.image_id, pi.product_id
        FROM product_images pi
        LEFT JOIN products p ON pi.product_id = p.product_id
        WHERE p.product_id IS NULL
    ");
    $orphanedImages = $imgStmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($orphanedImages)) {
        echo "<p style='color: green;'>✅ No orphaned images found</p>";
    } else {
        echo "<p style='color: orange;'>⚠️ Found " . count($orphanedImages) . " orphaned images</p>";
        $deleteImgStmt = $db->prepare("
            DELETE pi FROM product_images pi
            LEFT JOIN products p ON pi.product_id = p.product_id
            WHERE p.product_id IS NULL
        ");
        $deleteImgStmt->execute();
        echo "<p style='color: green;'>✅ Deleted " . $deleteImgStmt->rowCount() . " orphaned images</p>";
    }
    
    // 3. Clean up trash entries for deleted products
    echo "<hr>";
    echo "<h3>Step 3: Cleaning trash entries...</h3>";
    $trashStmt = $db->query("
        SELECT t.trash_id, t.product_id
        FROM trash t
        LEFT JOIN products p ON t.product_id = p.product_id
        WHERE t.product_id IS NOT NULL AND p.product_id IS NULL
    ");
    $orphanedTrash = $trashStmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($orphanedTrash)) {
        echo "<p style='color: green;'>✅ No orphaned trash entries found</p>";
    } else {
        echo "<p style='color: orange;'>⚠️ Found " . count($orphanedTrash) . " orphaned trash entries</p>";
        $deleteTrashStmt = $db->prepare("
            DELETE t FROM trash t
            LEFT JOIN products p ON t.product_id = p.product_id
            WHERE t.product_id IS NOT NULL AND p.product_id IS NULL
        ");
        $deleteTrashStmt->execute();
        echo "<p style='color: green;'>✅ Deleted " . $deleteTrashStmt->rowCount() . " orphaned trash entries</p>";
    }
    
    // 4. Fix products with invalid data
    echo "<hr>";
    echo "<h3>Step 4: Fixing invalid product data...</h3>";
    
    // Fix negative stock
    $fixStockStmt = $db->prepare("UPDATE products SET stock_quantity = 0 WHERE stock_quantity < 0");
    $fixStockStmt->execute();
    if ($fixStockStmt->rowCount() > 0) {
        echo "<p style='color: green;'>✅ Fixed " . $fixStockStmt->rowCount() . " products with negative stock</p>";
    }
    
    // Fix invalid prices
    $fixPriceStmt = $db->prepare("UPDATE products SET price = 0.01 WHERE price <= 0");
    $fixPriceStmt->execute();
    if ($fixPriceStmt->rowCount() > 0) {
        echo "<p style='color: green;'>✅ Fixed " . $fixPriceStmt->rowCount() . " products with invalid prices</p>";
    }
    
    // Commit transaction
    $db->commit();
    
    echo "<hr>";
    echo "<div style='background: #d4edda; padding: 20px; border: 2px solid #28a745; margin: 20px 0;'>";
    echo "<h3 style='color: #155724;'>✅ Cleanup Complete!</h3>";
    echo "<p>All corrupted/unreal data has been cleaned up.</p>";
    echo "<p><strong>Next steps:</strong></p>";
    echo "<ol>";
    echo "<li>Go back to admin panel</li>";
    echo "<li>Refresh the page</li>";
    echo "<li>Try deleting a product</li>";
    echo "<li>Should work now!</li>";
    echo "</ol>";
    echo "</div>";
    
    // Show remaining products
    echo "<hr>";
    echo "<h3>📊 Remaining Products:</h3>";
    $remainingStmt = $db->query("
        SELECT COUNT(*) as count FROM products
    ");
    $remaining = $remainingStmt->fetch(PDO::FETCH_ASSOC);
    echo "<p><strong>Total products in database:</strong> " . $remaining['count'] . "</p>";
    
} catch (Exception $e) {
    $db->rollBack();
    echo "<div style='background: #f8d7da; padding: 20px; border: 2px solid #dc3545; margin: 20px 0;'>";
    echo "<h3 style='color: #721c24;'>❌ Error:</h3>";
    echo "<p>" . htmlspecialchars($e->getMessage()) . "</p>";
    echo "</div>";
}
?>
