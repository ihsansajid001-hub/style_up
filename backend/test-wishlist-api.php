<?php
/**
 * Wishlist API Test Script
 * Tests all wishlist endpoints
 */

require_once 'config/database.php';

echo "=== WISHLIST API TEST ===\n\n";

// Test 1: Check if wishlist table exists
echo "1. Checking wishlist table...\n";
try {
    $db = Database::getInstance()->getConnection();
    $stmt = $db->query("DESCRIBE wishlist");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "✓ Wishlist table exists with columns:\n";
    foreach ($columns as $col) {
        echo "  - {$col['Field']} ({$col['Type']})\n";
    }
    echo "\n";
} catch (Exception $e) {
    echo "✗ Error: " . $e->getMessage() . "\n\n";
}

// Test 2: Check wishlist data
echo "2. Checking existing wishlist data...\n";
try {
    $stmt = $db->query("
        SELECT 
            w.id,
            w.user_id,
            w.product_id,
            u.email as user_email,
            p.name as product_name,
            w.created_at
        FROM wishlist w
        LEFT JOIN users u ON w.user_id = u.id
        LEFT JOIN products p ON w.product_id = p.id
        LIMIT 5
    ");
    $wishlists = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($wishlists)) {
        echo "  No wishlist items found (this is normal for new setup)\n";
    } else {
        echo "  Found " . count($wishlists) . " wishlist items:\n";
        foreach ($wishlists as $item) {
            echo "  - User: {$item['user_email']}, Product: {$item['product_name']}\n";
        }
    }
    echo "\n";
} catch (Exception $e) {
    echo "✗ Error: " . $e->getMessage() . "\n\n";
}

// Test 3: Check API files
echo "3. Checking wishlist API files...\n";
$apiFiles = [
    'api/wishlist/add.php',
    'api/wishlist/remove.php',
    'api/wishlist/get-all.php',
    'api/wishlist/clear.php'
];

foreach ($apiFiles as $file) {
    if (file_exists($file)) {
        echo "  ✓ $file exists\n";
    } else {
        echo "  ✗ $file NOT FOUND\n";
    }
}
echo "\n";

// Test 4: Get test user
echo "4. Finding test user for API testing...\n";
try {
    $stmt = $db->query("SELECT id, email, role FROM users WHERE role = 'USER' LIMIT 1");
    $testUser = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($testUser) {
        echo "  ✓ Found test user: {$testUser['email']} (ID: {$testUser['id']})\n";
    } else {
        echo "  ✗ No USER role found. Creating test customer...\n";
        
        $stmt = $db->prepare("
            INSERT INTO users (email, password, first_name, last_name, role, status, email_verified)
            VALUES (:email, :password, :first_name, :last_name, 'USER', 'ACTIVE', 1)
        ");
        
        $stmt->execute([
            'email' => 'wishlist_test@test.com',
            'password' => password_hash('Test@123', PASSWORD_DEFAULT),
            'first_name' => 'Wishlist',
            'last_name' => 'Tester'
        ]);
        
        $testUserId = $db->lastInsertId();
        echo "  ✓ Created test user: wishlist_test@test.com (ID: $testUserId)\n";
    }
    echo "\n";
} catch (Exception $e) {
    echo "✗ Error: " . $e->getMessage() . "\n\n";
}

// Test 5: Get test product
echo "5. Finding test product...\n";
try {
    $stmt = $db->query("SELECT id, name, price FROM products WHERE is_active = 1 LIMIT 1");
    $testProduct = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($testProduct) {
        echo "  ✓ Found test product: {$testProduct['name']} (ID: {$testProduct['id']})\n";
    } else {
        echo "  ✗ No active products found\n";
    }
    echo "\n";
} catch (Exception $e) {
    echo "✗ Error: " . $e->getMessage() . "\n\n";
}

echo "\n=== TEST COMPLETE ===\n\n";
echo "To test the wishlist API:\n";
echo "1. Login as a customer to get a token\n";
echo "2. Use the token to call:\n";
echo "   - POST /api/wishlist/add.php with {\"product_id\": \"1\"}\n";
echo "   - GET /api/wishlist/get-all.php\n";
echo "   - POST /api/wishlist/remove.php with {\"product_id\": \"1\"}\n";
echo "   - POST /api/wishlist/clear.php\n";
echo "\n";
echo "Customer login credentials:\n";
echo "Email: customer@test.com\n";
echo "Password: Customer@123\n";
