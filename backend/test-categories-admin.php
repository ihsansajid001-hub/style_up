<?php
// Test script to check categories and admin endpoint
header('Content-Type: application/json');

require_once __DIR__ . '/config/database.php';

echo "=== CATEGORY DATABASE TEST ===\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if category table exists
    echo "1. Checking if category table exists...\n";
    $stmt = $db->query("SHOW TABLES LIKE 'category'");
    $tableExists = $stmt->rowCount() > 0;
    echo "   Category table exists: " . ($tableExists ? "YES" : "NO") . "\n\n";
    
    if ($tableExists) {
        // Get all categories
        echo "2. Fetching all categories...\n";
        $stmt = $db->query("SELECT * FROM category");
        $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "   Found " . count($categories) . " categories\n\n";
        
        if (count($categories) > 0) {
            echo "3. Category details:\n";
            foreach ($categories as $cat) {
                echo "   - ID: {$cat['category_id']}, Name: {$cat['category_name']}, Active: {$cat['is_active']}\n";
            }
            echo "\n";
        }
        
        // Test the admin endpoint query
        echo "4. Testing admin endpoint query...\n";
        $query = "
            SELECT 
                c.category_id as id,
                c.category_name as name,
                c.category_description as description,
                c.category_image as image,
                c.is_active,
                COUNT(p.product_id) as product_count
            FROM category c
            LEFT JOIN products p ON c.category_id = p.category_id
            GROUP BY c.category_id
            ORDER BY c.category_name ASC
        ";
        
        $stmt = $db->query($query);
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "   Query returned " . count($result) . " categories\n\n";
        
        if (count($result) > 0) {
            echo "5. Formatted result:\n";
            echo json_encode($result, JSON_PRETTY_PRINT) . "\n\n";
        }
    }
    
    echo "=== TEST COMPLETE ===\n";
    
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
?>
