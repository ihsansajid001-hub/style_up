<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "Testing wishlist add endpoint...\n\n";

// Test 1: Check if files exist
echo "1. Checking files:\n";
$files = [
    'config/database.php',
    'config/cors.php',
    'includes/Auth.class.php',
    'includes/Response.class.php',
    'api/wishlist/add.php'
];

foreach ($files as $file) {
    echo "   - $file: " . (file_exists($file) ? "✓ EXISTS" : "✗ MISSING") . "\n";
}

// Test 2: Try to include Auth class
echo "\n2. Testing Auth class:\n";
try {
    require_once 'config/database.php';
    require_once 'includes/Auth.class.php';
    $auth = new Auth();
    echo "   ✓ Auth class loaded successfully\n";
    
    // Check if validateToken method exists
    if (method_exists($auth, 'validateToken')) {
        echo "   ✓ validateToken method exists\n";
    } else {
        echo "   ✗ validateToken method NOT FOUND\n";
    }
} catch (Exception $e) {
    echo "   ✗ Error: " . $e->getMessage() . "\n";
}

// Test 3: Check database connection
echo "\n3. Testing database:\n";
try {
    $db = Database::getInstance()->getConnection();
    echo "   ✓ Database connected\n";
    
    // Check if wishlist table exists
    $stmt = $db->query("SHOW TABLES LIKE 'wishlist'");
    if ($stmt->rowCount() > 0) {
        echo "   ✓ Wishlist table exists\n";
        
        // Show table structure
        $stmt = $db->query("DESCRIBE wishlist");
        $columns = $stmt->fetchAll(PDO::FETCH_COLUMN);
        echo "   Columns: " . implode(', ', $columns) . "\n";
    } else {
        echo "   ✗ Wishlist table NOT FOUND\n";
    }
} catch (Exception $e) {
    echo "   ✗ Database error: " . $e->getMessage() . "\n";
}

echo "\n4. Testing with sample token:\n";
echo "   Please provide a valid Bearer token to test authentication\n";
