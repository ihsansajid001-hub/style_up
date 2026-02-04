<?php
// Test supplier registration directly
error_reporting(E_ALL);
ini_set('display_errors', '1');

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/Auth.class.php';

echo "Testing Supplier Registration\n";
echo "=============================\n\n";

$testData = [
    'email' => 'testsupp' . time() . '@test.com',
    'password' => '1234567@',
    'first_name' => 'Test',
    'last_name' => 'Supplier',
    'business_name' => 'Test Business',
    'phone' => '+1234567890',
    'role' => 'SUPPLIER'
];

echo "Test Data:\n";
print_r($testData);
echo "\n";

try {
    $auth = new Auth();
    $result = $auth->register($testData);
    
    echo "Registration Result:\n";
    print_r($result);
    echo "\n";
    
    if ($result['success']) {
        echo "✅ Registration successful!\n";
        echo "User ID: " . $result['user_id'] . "\n";
        
        // Get user data
        $user = $auth->getUserById($result['user_id']);
        echo "\nUser Data:\n";
        print_r($user);
    } else {
        echo "❌ Registration failed: " . $result['message'] . "\n";
    }
    
} catch (Exception $e) {
    echo "💥 Exception: " . $e->getMessage() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString() . "\n";
}
?>
