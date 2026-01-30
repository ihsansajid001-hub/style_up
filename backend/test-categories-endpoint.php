<?php
// Test categories endpoint
header('Content-Type: application/json');

echo "Testing categories endpoint...\n\n";

// Test 1: Check if file exists
$file = __DIR__ . '/api/categories/get-all.php';
echo "File exists: " . (file_exists($file) ? 'YES' : 'NO') . "\n";

// Test 2: Try to include database
try {
    require_once __DIR__ . '/config/database.php';
    echo "Database class loaded successfully\n";
    
    $db = Database::getInstance()->getConnection();
    echo "Database connection successful\n";
    
    // Test query
    $query = "SELECT category_id, category_name FROM category WHERE is_active = 1 LIMIT 3";
    $stmt = $db->query($query);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "\nCategories found: " . count($categories) . "\n";
    echo json_encode($categories, JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    echo "Trace: " . $e->getTraceAsString() . "\n";
}
?>
