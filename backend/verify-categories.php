<?php
require_once __DIR__ . '/config/database.php';

echo "<h2>Verifying Categories in Database</h2>";
echo "<hr>";

try {
    $db = Database::getInstance()->getConnection();
    
    // Check category table
    echo "<h3>Checking 'category' table...</h3>";
    $stmt = $db->query("SHOW TABLES LIKE 'category'");
    if ($stmt->rowCount() > 0) {
        echo "✅ Table 'category' EXISTS<br><br>";
        
        // Show structure
        echo "<h4>Table Structure:</h4>";
        $stmt = $db->query("DESCRIBE category");
        echo "<table border='1' cellpadding='5' style='border-collapse: collapse;'>";
        echo "<tr style='background: #f0f0f0;'><th>Field</th><th>Type</th><th>Null</th><th>Key</th><th>Default</th></tr>";
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            echo "<tr>";
            echo "<td>{$row['Field']}</td>";
            echo "<td>{$row['Type']}</td>";
            echo "<td>{$row['Null']}</td>";
            echo "<td>{$row['Key']}</td>";
            echo "<td>{$row['Default']}</td>";
            echo "</tr>";
        }
        echo "</table><br>";
        
        // Show data
        echo "<h4>Current Categories:</h4>";
        $stmt = $db->query("SELECT * FROM category ORDER BY category_name");
        $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        if (count($categories) > 0) {
            echo "<table border='1' cellpadding='10' style='border-collapse: collapse;'>";
            echo "<tr style='background: #f0f0f0;'>";
            echo "<th>ID</th><th>Name</th><th>Description</th><th>Image</th><th>Active</th></tr>";
            foreach ($categories as $cat) {
                echo "<tr>";
                echo "<td>{$cat['category_id']}</td>";
                echo "<td><strong>{$cat['category_name']}</strong></td>";
                echo "<td>{$cat['category_description']}</td>";
                echo "<td>{$cat['category_image']}</td>";
                echo "<td>" . ($cat['is_active'] ? '✅' : '❌') . "</td>";
                echo "</tr>";
            }
            echo "</table>";
            echo "<p><strong>Total: " . count($categories) . " categories</strong></p>";
        } else {
            echo "<p style='color: orange;'>⚠️ No categories found in table</p>";
        }
    } else {
        echo "❌ Table 'category' DOES NOT EXIST<br>";
    }
    
    echo "<hr>";
    echo "<h3>Checking Endpoints:</h3>";
    $endpoints = [
        'get-all.php' => 'Get all categories',
        'create.php' => 'Create category',
        'update.php' => 'Update category',
        'delete.php' => 'Delete category'
    ];
    
    echo "<ul>";
    foreach ($endpoints as $file => $desc) {
        $path = __DIR__ . '/api/admin/categories/' . $file;
        if (file_exists($path)) {
            echo "<li>✅ <strong>$file</strong> - $desc</li>";
        } else {
            echo "<li>❌ <strong>$file</strong> - MISSING!</li>";
        }
    }
    echo "</ul>";
    
} catch (Exception $e) {
    echo "<h3 style='color: red;'>Error:</h3>";
    echo "<p>" . $e->getMessage() . "</p>";
}
?>
