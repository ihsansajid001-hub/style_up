<?php
/**
 * Test Payment Method API
 * Diagnose what's causing the HTML error response
 */

// Enable error display for debugging
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

echo "=== Payment Method API Diagnostic ===\n\n";

// 1. Check PHP version
echo "1. PHP Version: " . phpversion() . "\n";

// 2. Check PDO extension
echo "2. PDO Extension: " . (extension_loaded('pdo') ? '✓ Loaded' : '✗ NOT LOADED') . "\n";
echo "   PDO MySQL: " . (extension_loaded('pdo_mysql') ? '✓ Loaded' : '✗ NOT LOADED') . "\n";

// 3. Check database connection
echo "\n3. Testing Database Connection:\n";
try {
    require_once 'config/database.php';
    $db = Database::getInstance();
    $conn = $db->getConnection();
    echo "   ✓ Database connection successful\n";
} catch (Exception $e) {
    echo "   ✗ Database connection failed: " . $e->getMessage() . "\n";
    exit(1);
}

// 4. Check Auth class
echo "\n4. Testing Auth Class:\n";
try {
    require_once 'includes/Auth.class.php';
    $auth = new Auth();
    echo "   ✓ Auth class loaded successfully\n";
} catch (Exception $e) {
    echo "   ✗ Auth class failed: " . $e->getMessage() . "\n";
    exit(1);
}

// 5. Test payment method API endpoint
echo "\n5. Testing Payment Method API Endpoint:\n";
echo "   URL: http://localhost/styleup/backend/api/payment-method/get-all.php\n";
echo "   Note: You need to test this with a valid token in the browser\n";

// 6. Check if payment_method table exists
echo "\n6. Checking payment_method table:\n";
try {
    $stmt = $conn->query("SHOW TABLES LIKE 'payment_method'");
    if ($stmt->rowCount() > 0) {
        echo "   ✓ payment_method table exists\n";
        
        // Check table structure
        $stmt = $conn->query("DESCRIBE payment_method");
        $columns = $stmt->fetchAll(PDO::FETCH_COLUMN);
        echo "   Columns: " . implode(', ', $columns) . "\n";
    } else {
        echo "   ✗ payment_method table does NOT exist\n";
        echo "   Run the database setup script to create it\n";
    }
} catch (Exception $e) {
    echo "   ✗ Error checking table: " . $e->getMessage() . "\n";
}

// 7. Check customer table
echo "\n7. Checking customer table:\n";
try {
    $stmt = $conn->query("SHOW TABLES LIKE 'customer'");
    if ($stmt->rowCount() > 0) {
        echo "   ✓ customer table exists\n";
    } else {
        echo "   ✗ customer table does NOT exist\n";
    }
} catch (Exception $e) {
    echo "   ✗ Error checking table: " . $e->getMessage() . "\n";
}

echo "\n=== Diagnostic Complete ===\n";
echo "\nIf all checks pass, the issue might be:\n";
echo "1. Missing token in the request\n";
echo "2. Invalid token\n";
echo "3. CORS issues\n";
echo "4. PHP error_reporting outputting HTML before JSON\n";
echo "\nTo fix: Check browser console for the actual error message\n";
?>
