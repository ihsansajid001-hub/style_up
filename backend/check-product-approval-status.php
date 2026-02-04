<?php
require_once __DIR__ . '/config/database.php';

try {
    $database = Database::getInstance();
    $db = $database->getConnection();
    
    // Check approval status distribution
    $sql = "SELECT 
                approval_status, 
                COUNT(*) as count,
                status
            FROM products 
            GROUP BY approval_status, status
            ORDER BY approval_status, status";
    
    $stmt = $db->prepare($sql);
    $stmt->execute();
    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "<h2>Product Approval Status Distribution</h2>";
    echo "<table border='1' cellpadding='10'>";
    echo "<tr><th>Approval Status</th><th>Product Status</th><th>Count</th></tr>";
    
    foreach ($results as $row) {
        echo "<tr>";
        echo "<td>" . htmlspecialchars($row['approval_status'] ?? 'NULL') . "</td>";
        echo "<td>" . htmlspecialchars($row['status'] ?? 'NULL') . "</td>";
        echo "<td>" . $row['count'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
    
    // Show sample products
    $sql2 = "SELECT product_id, product_name, approval_status, status FROM products LIMIT 10";
    $stmt2 = $db->prepare($sql2);
    $stmt2->execute();
    $samples = $stmt2->fetchAll(PDO::FETCH_ASSOC);
    
    echo "<h2>Sample Products (First 10)</h2>";
    echo "<table border='1' cellpadding='10'>";
    echo "<tr><th>ID</th><th>Name</th><th>Approval Status</th><th>Status</th></tr>";
    
    foreach ($samples as $product) {
        echo "<tr>";
        echo "<td>" . $product['product_id'] . "</td>";
        echo "<td>" . htmlspecialchars($product['product_name']) . "</td>";
        echo "<td>" . htmlspecialchars($product['approval_status'] ?? 'NULL') . "</td>";
        echo "<td>" . htmlspecialchars($product['status'] ?? 'NULL') . "</td>";
        echo "</tr>";
    }
    echo "</table>";
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
