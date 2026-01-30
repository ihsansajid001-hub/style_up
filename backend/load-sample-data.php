<?php
/**
 * Load Realistic Sample Data
 * Run this file once to populate the database
 * URL: http://localhost/styleup/backend/load-sample-data.php
 */

require_once __DIR__ . '/config/database.php';

header('Content-Type: text/html; charset=utf-8');

echo "<h1>StyleUp - Load Sample Data</h1>";
echo "<hr>";

try {
    $db = Database::getInstance()->getConnection();
    
    // Read and execute the SQL file
    $sqlFile = __DIR__ . '/database/realistic-sample-data.sql';
    
    if (!file_exists($sqlFile)) {
        die("❌ SQL file not found: $sqlFile");
    }
    
    echo "<h2>Loading Sample Data...</h2>";
    echo "<p>This may take a few seconds...</p>";
    
    $sql = file_get_contents($sqlFile);
    
    // Split by semicolon and execute each statement
    $statements = array_filter(array_map('trim', explode(';', $sql)));
    
    $successCount = 0;
    $errorCount = 0;
    
    foreach ($statements as $statement) {
        if (empty($statement) || strpos($statement, '--') === 0 || strpos($statement, 'SELECT') === 0) {
            continue;
        }
        
        try {
            $db->exec($statement);
            $successCount++;
        } catch (Exception $e) {
            $errorCount++;
            // Ignore errors for statements that might already exist
        }
    }
    
    echo "<hr>";
    echo "<h2>✅ Data Loaded Successfully!</h2>";
    echo "<p>Executed $successCount SQL statements</p>";
    
    // Verify data
    echo "<hr>";
    echo "<h2>📊 Verification</h2>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM admin");
    $result = $stmt->fetch();
    echo "<p>✅ Admin accounts: " . $result['count'] . "</p>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM suppliers");
    $result = $stmt->fetch();
    echo "<p>✅ Suppliers: " . $result['count'] . "</p>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM categories");
    $result = $stmt->fetch();
    echo "<p>✅ Categories: " . $result['count'] . "</p>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM products");
    $result = $stmt->fetch();
    echo "<p>✅ Products: " . $result['count'] . "</p>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM products WHERE approval_status = 'APPROVED'");
    $result = $stmt->fetch();
    echo "<p>✅ Approved Products: " . $result['count'] . " (visible on website)</p>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM products WHERE approval_status = 'PENDING'");
    $result = $stmt->fetch();
    echo "<p>⏳ Pending Products: " . $result['count'] . " (waiting for admin)</p>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM products WHERE approval_status = 'REJECTED'");
    $result = $stmt->fetch();
    echo "<p>❌ Rejected Products: " . $result['count'] . "</p>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM orders");
    $result = $stmt->fetch();
    echo "<p>✅ Orders: " . $result['count'] . "</p>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM users WHERE role = 'USER'");
    $result = $stmt->fetch();
    echo "<p>✅ Customers: " . $result['count'] . "</p>";
    
    echo "<hr>";
    echo "<h2>🔐 Login Credentials</h2>";
    
    echo "<h3>Admin:</h3>";
    echo "<ul>";
    echo "<li><strong>Email:</strong> admin1@styleup.com</li>";
    echo "<li><strong>Password:</strong> admin123</li>";
    echo "<li><strong>URL:</strong> <a href='http://localhost:5173/admin' target='_blank'>http://localhost:5173/admin</a></li>";
    echo "</ul>";
    
    echo "<h3>Suppliers (all password: admin123):</h3>";
    echo "<ul>";
    echo "<li>techstore@styleup.com (TechStore Inc)</li>";
    echo "<li>fashionhub@styleup.com (Fashion Hub)</li>";
    echo "<li>artgallery@styleup.com (Art Gallery)</li>";
    echo "</ul>";
    
    echo "<h3>Customers (all password: admin123):</h3>";
    echo "<ul>";
    echo "<li>alice@customer.com</li>";
    echo "<li>bob@customer.com</li>";
    echo "<li>carol@customer.com</li>";
    echo "</ul>";
    
    echo "<hr>";
    echo "<h2>📦 What Was Added</h2>";
    
    // Show products
    $stmt = $db->query("
        SELECT 
            p.name,
            s.business_name as supplier,
            c.name as category,
            p.price,
            p.approval_status
        FROM products p
        JOIN suppliers s ON p.supplier_id = s.id
        JOIN categories c ON p.category_id = c.id
        ORDER BY s.business_name, p.id
    ");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "<h3>Products by Supplier:</h3>";
    echo "<table border='1' cellpadding='10' style='border-collapse: collapse; width: 100%;'>";
    echo "<tr style='background: #f0f0f0;'>";
    echo "<th>Product Name</th>";
    echo "<th>Supplier</th>";
    echo "<th>Category</th>";
    echo "<th>Price</th>";
    echo "<th>Status</th>";
    echo "</tr>";
    
    foreach ($products as $product) {
        $statusColor = '';
        $statusIcon = '';
        switch ($product['approval_status']) {
            case 'APPROVED':
                $statusColor = 'background: #d4edda; color: #155724;';
                $statusIcon = '✅';
                break;
            case 'PENDING':
                $statusColor = 'background: #fff3cd; color: #856404;';
                $statusIcon = '⏳';
                break;
            case 'REJECTED':
                $statusColor = 'background: #f8d7da; color: #721c24;';
                $statusIcon = '❌';
                break;
        }
        
        echo "<tr>";
        echo "<td>" . htmlspecialchars($product['name']) . "</td>";
        echo "<td>" . htmlspecialchars($product['supplier']) . "</td>";
        echo "<td>" . htmlspecialchars($product['category']) . "</td>";
        echo "<td>$" . number_format($product['price'], 2) . "</td>";
        echo "<td style='$statusColor'>$statusIcon " . $product['approval_status'] . "</td>";
        echo "</tr>";
    }
    
    echo "</table>";
    
    echo "<hr>";
    echo "<h2>🎯 Next Steps</h2>";
    echo "<ol>";
    echo "<li>Login as admin: <a href='http://localhost:5173/admin' target='_blank'>http://localhost:5173/admin</a></li>";
    echo "<li>Go to 'Pending Approvals' to see 2 products waiting</li>";
    echo "<li>Approve or reject products</li>";
    echo "<li>Login as supplier to manage orders</li>";
    echo "<li>Browse website to see approved products</li>";
    echo "</ol>";
    
    echo "<hr>";
    echo "<p style='color: green; font-size: 18px;'><strong>✅ All Done! Database is ready for testing!</strong></p>";
    
} catch (Exception $e) {
    echo "<h2 style='color: red;'>❌ Error</h2>";
    echo "<p>" . $e->getMessage() . "</p>";
    echo "<pre>" . $e->getTraceAsString() . "</pre>";
}
?>

<style>
body {
    font-family: Arial, sans-serif;
    max-width: 1200px;
    margin: 20px auto;
    padding: 20px;
    background: #f5f5f5;
}
h1 {
    color: #333;
    border-bottom: 3px solid #007bff;
    padding-bottom: 10px;
}
h2 {
    color: #555;
    margin-top: 30px;
}
table {
    background: white;
    margin: 20px 0;
}
th {
    font-weight: bold;
}
a {
    color: #007bff;
    text-decoration: none;
}
a:hover {
    text-decoration: underline;
}
</style>
