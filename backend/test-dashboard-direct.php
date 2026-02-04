<?php
// Direct test of dashboard stats API
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "Testing Dashboard Stats API\n";
echo "============================\n\n";

// Test 1: Check if files exist
echo "1. Checking required files:\n";
$files = [
    'config/database.php',
    'includes/Response.class.php',
    'includes/Auth.class.php',
    'api/admin/dashboard-stats.php'
];

foreach ($files as $file) {
    echo "   - $file: " . (file_exists($file) ? "✓ EXISTS" : "✗ MISSING") . "\n";
}

// Test 2: Check database connection
echo "\n2. Testing database connection:\n";
try {
    require_once 'config/database.php';
    $db = Database::getInstance()->getConnection();
    echo "   ✓ Database connection successful\n";
    
    // Check if tables exist
    $tables = ['users', 'products', 'orders', 'category'];
    foreach ($tables as $table) {
        $stmt = $db->query("SHOW TABLES LIKE '$table'");
        $exists = $stmt->rowCount() > 0;
        echo "   - Table '$table': " . ($exists ? "✓ EXISTS" : "✗ MISSING") . "\n";
    }
} catch (Exception $e) {
    echo "   ✗ Database error: " . $e->getMessage() . "\n";
}

// Test 3: Make actual HTTP request to the API
echo "\n3. Testing API endpoint:\n";
echo "   URL: http://localhost/styleup-api/api/admin/dashboard-stats.php\n";

// You need to provide a valid admin token
echo "\n   Note: You need to login first to get an admin token\n";
echo "   Then test with: curl -H 'Authorization: Bearer YOUR_TOKEN' http://localhost/styleup-api/api/admin/dashboard-stats.php\n";

echo "\n4. Checking for PHP errors in dashboard-stats.php:\n";
ob_start();
$_SERVER['REQUEST_METHOD'] = 'GET';
$_SERVER['HTTP_AUTHORIZATION'] = 'Bearer test'; // This will fail auth but we can see if there are syntax errors

try {
    include 'api/admin/dashboard-stats.php';
} catch (Exception $e) {
    echo "   ✗ Error: " . $e->getMessage() . "\n";
}
$output = ob_get_clean();

if (strpos($output, '<br') !== false || strpos($output, 'Warning') !== false || strpos($output, 'Notice') !== false) {
    echo "   ✗ PHP errors/warnings detected:\n";
    echo "   " . str_replace("\n", "\n   ", $output) . "\n";
} else {
    echo "   ✓ No obvious PHP errors\n";
}

echo "\nDone!\n";
?>
