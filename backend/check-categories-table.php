<?php
require_once __DIR__ . '/config/database.php';

echo "<h2>Checking Categories Table</h2>";

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if category table exists
    echo "<h3>1. Checking if 'category' table exists...</h3>";
    $stmt = $db->query("SHOW TABLES LIKE 'category'");
    $tableExists = $stmt->rowCount() > 0;
    
    if ($tableExists) {
        echo "✓ Table 'category' EXISTS<br><br>";
        
        // Show table structure
        echo "<h3>2. Table Structure:</h3>";
        $stmt = $db->query("DESCRIBE category");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "<pre>";
        print_r($columns);
        echo "</pre>";
        
        // Show data
        echo "<h3>3. Current Data:</h3>";
        $stmt = $db->query("SELECT * FROM category");
        $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "Total categories: " . count($categories) . "<br><br>";
        echo "<pre>";
        print_r($categories);
        echo "</pre>";
        
    } else {
        echo "✗ Table 'category' DOES NOT EXIST<br>";
        echo "<strong>Need to create the table!</strong><br><br>";
        
        // Create the table
        echo "<h3>Creating 'category' table...</h3>";
        $createTable = "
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
        
        $db->exec($createTable);
        echo "✓ Table created successfully!<br><br>";
        
        // Insert default categories
        echo "<h3>Inserting default categories...</h3>";
        $insertCategories = "
        INSERT INTO `category` (`category_name`, `category_description`, `category_image`, `is_active`) VALUES
        ('Fashion', 'Clothing, accessories, and fashion items', '/images/categories/fashion.jpg', 1),
        ('Paintings', 'Art and paintings collection', '/images/categories/paintings.jpg', 1),
        ('Decorations', 'Home and office decorations', '/images/categories/decorations.jpg', 1),
        ('Electronics', 'Electronic devices and gadgets', '/images/categories/electronics.jpg', 1),
        ('Books', 'Books and publications', '/images/categories/books.jpg', 1),
        ('Sports', 'Sports equipment and accessories', '/images/categories/sports.jpg', 1);
        ";
        
        $db->exec($insertCategories);
        echo "✓ Default categories inserted!<br><br>";
        
        // Show the new data
        echo "<h3>New Categories:</h3>";
        $stmt = $db->query("SELECT * FROM category");
        $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "<pre>";
        print_r($categories);
        echo "</pre>";
    }
    
    echo "<hr>";
    echo "<h3>✓ Categories table is ready!</h3>";
    echo "<p>You can now use the category management features.</p>";
    
} catch (Exception $e) {
    echo "<h3 style='color: red;'>✗ Error:</h3>";
    echo "<p>" . $e->getMessage() . "</p>";
    echo "<pre>" . $e->getTraceAsString() . "</pre>";
}
?>
