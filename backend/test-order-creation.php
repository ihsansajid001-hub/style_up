<?php
echo "=== Testing Order Creation Endpoint ===\n\n";

// Test 1: Check if file exists
$createFile = __DIR__ . '/api/orders/create.php';
if (file_exists($createFile)) {
    echo "✓ create.php file exists\n";
} else {
    echo "✗ create.php file NOT found\n";
    exit(1);
}

// Test 2: Check for syntax errors
echo "\nChecking for PHP syntax errors...\n";
$output = [];
$return = 0;
exec("php -l \"$createFile\" 2>&1", $output, $return);
if ($return === 0) {
    echo "✓ No syntax errors\n";
} else {
    echo "✗ Syntax errors found:\n";
    echo implode("\n", $output) . "\n";
    exit(1);
}

// Test 3: Check database connection
echo "\nChecking database connection...\n";
require_once __DIR__ . '/config/database.php';
try {
    $db = Database::getInstance()->getConnection();
    echo "✓ Database connection successful\n";
} catch (Exception $e) {
    echo "✗ Database connection failed: " . $e->getMessage() . "\n";
    exit(1);
}

// Test 4: Check required tables
echo "\nChecking required tables...\n";
$requiredTables = ['customer', 'orders', 'order_item', 'address', 'products', 'notifications'];
foreach ($requiredTables as $table) {
    $stmt = $db->query("SHOW TABLES LIKE '$table'");
    if ($stmt->rowCount() > 0) {
        echo "✓ Table '$table' exists\n";
    } else {
        echo "✗ Table '$table' NOT found\n";
    }
}

// Test 5: Check if we have test data
echo "\nChecking test data...\n";
$stmt = $db->query("SELECT COUNT(*) as count FROM customer");
$customerCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
echo "  Customers: $customerCount\n";

$stmt = $db->query("SELECT COUNT(*) as count FROM products WHERE stock_quantity > 0");
$productCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
echo "  Products in stock: $productCount\n";

if ($customerCount > 0 && $productCount > 0) {
    echo "✓ Test data available\n";
} else {
    echo "⚠ Limited test data - may need to add more\n";
}

echo "\n=== All checks completed ===\n";
echo "\nIf all checks passed, the issue is likely:\n";
echo "1. Missing or invalid authentication token\n";
echo "2. CORS configuration issue\n";
echo "3. Frontend API URL mismatch\n";
echo "\nCheck browser console for the actual error message.\n";
?>
