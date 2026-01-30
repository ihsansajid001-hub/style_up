<?php
echo "<h2>Complete Fix - Database + CORS</h2>";
echo "<hr>";

// First check Apache modules
echo "<h3>Step 0: Checking Apache modules...</h3>";

if (function_exists('apache_get_modules')) {
    $modules = apache_get_modules();
    $hasHeaders = in_array('mod_headers', $modules);
    $hasRewrite = in_array('mod_rewrite', $modules);
    
    echo "mod_headers: " . ($hasHeaders ? "✅ ENABLED" : "❌ DISABLED") . "<br>";
    echo "mod_rewrite: " . ($hasRewrite ? "✅ ENABLED" : "❌ DISABLED") . "<br>";
    
    if (!$hasHeaders || !$hasRewrite) {
        echo "<br><div style='background: #ffcccc; padding: 15px; border: 2px solid red;'>";
        echo "<h3 style='color: red;'>⚠️ CRITICAL: Apache modules are DISABLED!</h3>";
        echo "<p><strong>You MUST enable these modules for CORS to work:</strong></p>";
        echo "<ol>";
        echo "<li>Open: <code>C:\\xampp\\apache\\conf\\httpd.conf</code></li>";
        if (!$hasHeaders) {
            echo "<li>Find: <code>#LoadModule headers_module modules/mod_headers.so</code></li>";
            echo "<li>Remove the <code>#</code> to make it: <code>LoadModule headers_module modules/mod_headers.so</code></li>";
        }
        if (!$hasRewrite) {
            echo "<li>Find: <code>#LoadModule rewrite_module modules/mod_rewrite.so</code></li>";
            echo "<li>Remove the <code>#</code> to make it: <code>LoadModule rewrite_module modules/mod_rewrite.so</code></li>";
        }
        echo "<li>Save the file</li>";
        echo "<li>Restart Apache from XAMPP Control Panel</li>";
        echo "</ol>";
        echo "<p><strong>OR run: ENABLE_MODULES_NOW.bat</strong></p>";
        echo "</div><br>";
    } else {
        echo "✅ All required modules are enabled!<br>";
    }
} else {
    echo "⚠️ Cannot check modules (not running as Apache module)<br>";
}

echo "<br>";

require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h3>Step 1: Checking category table...</h3>";
    
    // Check if table exists
    $stmt = $db->query("SHOW TABLES LIKE 'category'");
    $exists = $stmt->rowCount() > 0;
    
    if (!$exists) {
        echo "❌ Table 'category' does NOT exist<br>";
        echo "Creating table...<br>";
        
        // Create category table
        $sql = "
        CREATE TABLE IF NOT EXISTS `category` (
            `category_id` int(11) NOT NULL AUTO_INCREMENT,
            `category_name` varchar(100) NOT NULL,
            `category_description` text,
            `category_image` varchar(255) DEFAULT NULL,
            `is_active` tinyint(1) DEFAULT 1,
            `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`category_id`),
            UNIQUE KEY `category_name` (`category_name`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ";
        
        $db->exec($sql);
        echo "✅ Table created successfully!<br>";
    } else {
        echo "✅ Table 'category' already exists<br>";
    }
    
    echo "<br><h3>Step 2: Checking for data...</h3>";
    
    // Check if we have categories
    $stmt = $db->query("SELECT COUNT(*) as count FROM category");
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    $count = $result['count'];
    
    echo "Current categories: $count<br>";
    
    if ($count == 0) {
        echo "No categories found. Inserting default categories...<br>";
        
        // Insert default categories
        $sql = "
        INSERT INTO `category` (`category_name`, `category_description`, `category_image`, `is_active`) VALUES
        ('Fashion', 'Clothing, accessories, and fashion items', '/images/categories/fashion.jpg', 1),
        ('Paintings', 'Art and paintings collection', '/images/categories/paintings.jpg', 1),
        ('Decorations', 'Home and office decorations', '/images/categories/decorations.jpg', 1),
        ('Electronics', 'Electronic devices and gadgets', '/images/categories/electronics.jpg', 1),
        ('Books', 'Books and publications', '/images/categories/books.jpg', 1),
        ('Sports', 'Sports equipment and accessories', '/images/categories/sports.jpg', 1),
        ('Jewelry', 'Jewelry and accessories', '/images/categories/jewelry.jpg', 1),
        ('Home & Garden', 'Home and garden items', '/images/categories/home-garden.jpg', 1);
        ";
        
        $db->exec($sql);
        echo "✅ Default categories inserted!<br>";
    } else {
        echo "✅ Categories already exist<br>";
    }
    
    echo "<br><h3>Step 3: Verifying data...</h3>";
    
    // Show all categories
    $stmt = $db->query("SELECT * FROM category ORDER BY category_name");
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "<table border='1' cellpadding='10' style='border-collapse: collapse;'>";
    echo "<tr style='background: #f0f0f0;'>";
    echo "<th>ID</th><th>Name</th><th>Description</th><th>Active</th><th>Created</th>";
    echo "</tr>";
    
    foreach ($categories as $cat) {
        echo "<tr>";
        echo "<td>{$cat['category_id']}</td>";
        echo "<td><strong>{$cat['category_name']}</strong></td>";
        echo "<td>{$cat['category_description']}</td>";
        echo "<td>" . ($cat['is_active'] ? '✅ Yes' : '❌ No') . "</td>";
        echo "<td>{$cat['created_at']}</td>";
        echo "</tr>";
    }
    
    echo "</table>";
    
    echo "<br><hr>";
    echo "<h2 style='color: green;'>✅ SUCCESS! Categories database is ready!</h2>";
    echo "<p>Total categories: " . count($categories) . "</p>";
    
    // Final check for CORS
    echo "<br><h3>Final Step: CORS Status</h3>";
    if (function_exists('apache_get_modules')) {
        $modules = apache_get_modules();
        $hasHeaders = in_array('mod_headers', $modules);
        
        if ($hasHeaders) {
            echo "<div style='background: #ccffcc; padding: 15px; border: 2px solid green;'>";
            echo "<h3 style='color: green;'>✅ CORS is ready!</h3>";
            echo "<p>mod_headers is enabled. Your app should work now!</p>";
            echo "<p><strong>Test at: <a href='http://localhost:5173' target='_blank'>http://localhost:5173</a></strong></p>";
            echo "</div>";
        } else {
            echo "<div style='background: #ffcccc; padding: 15px; border: 2px solid red;'>";
            echo "<h3 style='color: red;'>❌ CORS will NOT work!</h3>";
            echo "<p><strong>You MUST enable mod_headers:</strong></p>";
            echo "<p>1. Run: <code>ENABLE_MODULES_NOW.bat</code></p>";
            echo "<p>2. Or manually edit httpd.conf (see instructions above)</p>";
            echo "<p>3. Restart Apache</p>";
            echo "</div>";
        }
    }
    
} catch (Exception $e) {
    echo "<h3 style='color: red;'>❌ ERROR:</h3>";
    echo "<p style='color: red;'>" . $e->getMessage() . "</p>";
    echo "<pre>" . $e->getTraceAsString() . "</pre>";
}
?>
