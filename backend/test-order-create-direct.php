<?php
// Test order creation endpoint directly
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "Testing order creation endpoint...\n\n";

// Simulate POST request
$_SERVER['REQUEST_METHOD'] = 'POST';

// Create test data
$testData = [
    'items' => [
        [
            'product_id' => 1,
            'quantity' => 2,
            'price' => 29.99
        ]
    ],
    'address' => [
        'address_line' => '123 Test St',
        'city' => 'Test City',
        'state' => 'TS',
        'postal_code' => '12345',
        'country' => 'USA'
    ],
    'shipping_method' => 'Standard Shipping'
];

// Set up input stream
$_SERVER['HTTP_AUTHORIZATION'] = 'Bearer test_token';

// Capture output
ob_start();

// Mock the input
$GLOBALS['HTTP_RAW_POST_DATA'] = json_encode($testData);

try {
    include 'api/orders/create.php';
} catch (Exception $e) {
    echo "Exception caught: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . "\n";
    echo "Line: " . $e->getLine() . "\n";
}

$output = ob_get_clean();
echo $output;
?>
