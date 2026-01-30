<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if category table exists
    $stmt = $db->query("SHOW TABLES LIKE 'category'");
    $categoryExists = $stmt->rowCount() > 0;
    
    echo "Category table exists: " . ($categoryExists ? "YES" : "NO") . "\n\n";
    
    if ($categoryExists) {
        // Get column structure
        $stmt = $db->query("DESCRIBE category");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo "Category table structure:\n";
        foreach ($columns as $col) {
            echo "  - {$col['Field']} ({$col['Type']})\n";
        }
        
        echo "\n";
        
        // Get sample data
        $stmt = $db->query("SELECT * FROM category LIMIT 3");
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo "Sample data:\n";
        print_r($rows);
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
