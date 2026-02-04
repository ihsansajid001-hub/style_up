<?php
// Direct test of registration endpoint
error_reporting(E_ALL);
ini_set('display_errors', '1');

echo "Testing Registration Endpoint Directly\n";
echo "======================================\n\n";

// Simulate POST request
$_SERVER['REQUEST_METHOD'] = 'POST';

// Test data
$testData = [
    'email' => 'testuser' . time() . '@test.com',
    'password' => '1234567@',
    'first_name' => 'Test',
    'last_name' => 'Supplier',
    'business_name' => 'Test Business',
    'phone' => '+1234567890',
    'role' => 'SUPPLIER'
];

// Simulate JSON input
$GLOBALS['HTTP_RAW_POST_DATA'] = json_encode($testData);

// Capture output
ob_start();

// Include the registration endpoint
include __DIR__ . '/backend/api/auth/register.php';

$output = ob_get_clean();

echo "Output:\n";
echo $output;
echo "\n";
?>
