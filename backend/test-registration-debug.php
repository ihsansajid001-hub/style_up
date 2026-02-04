<?php
// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/Auth.class.php';

echo "<h2>Registration Debug Test</h2>";

// Test data
$testData = [
    'email' => 'testuser' . time() . '@example.com',
    'password' => 'password123',
    'first_name' => 'Test',
    'last_name' => 'User',
    'phone' => '1234567890'
];

echo "<h3>Test Data:</h3>";
echo "<pre>" . print_r($testData, true) . "</pre>";

try {
    $auth = new Auth();
    echo "<p>✅ Auth class instantiated</p>";
    
    $result = $auth->register($testData);
    
    echo "<h3>Registration Result:</h3>";
    echo "<pre>" . print_r($result, true) . "</pre>";
    
    if ($result['success']) {
        echo "<p style='color: green;'>✅ Registration successful!</p>";
    } else {
        echo "<p style='color: red;'>❌ Registration failed: " . $result['message'] . "</p>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Exception: " . $e->getMessage() . "</p>";
    echo "<pre>" . $e->getTraceAsString() . "</pre>";
}

// Check if activity_logs table exists
echo "<h3>Database Tables Check:</h3>";
try {
    $db = Database::getInstance()->getConnection();
    
    $tables = ['users', 'customer', 'supplier', 'cart', 'activity_logs', 'notifications'];
    
    foreach ($tables as $table) {
        $stmt = $db->query("SHOW TABLES LIKE '$table'");
        if ($stmt->rowCount() > 0) {
            echo "<p>✅ Table '$table' exists</p>";
            
            // Show structure for activity_logs
            if ($table === 'activity_logs') {
                $stmt = $db->query("DESCRIBE $table");
                $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo "<pre>" . print_r($columns, true) . "</pre>";
            }
        } else {
            echo "<p style='color: red;'>❌ Table '$table' does NOT exist</p>";
        }
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>Database check error: " . $e->getMessage() . "</p>";
}
?>
