<?php
// Direct test of order creation endpoint
echo "=== Direct Order Creation Test ===\n\n";

// Simulate the request
$_SERVER['REQUEST_METHOD'] = 'POST';
$_SERVER['HTTP_AUTHORIZATION'] = 'Bearer YOUR_TOKEN_HERE'; // Replace with actual token

// Prepare test data
$testData = [
    'items' => [
        [
            'product_id' => 1,
            'quantity' => 1,
            'price' => 29.99
        ]
    ],
    'address' => [
        'address_line' => '123 Test Street',
        'city' => 'Test City',
        'state' => 'TS',
        'postal_code' => '12345',
        'country' => 'USA'
    ],
    'shipping_method' => 'Standard Shipping'
];

// Set up input stream
$_SERVER['CONTENT_TYPE'] = 'application/json';
file_put_contents('php://input', json_encode($testData));

echo "Test data prepared:\n";
echo json_encode($testData, JSON_PRETTY_PRINT) . "\n\n";

echo "To test with a real token:\n";
echo "1. Login to the application\n";
echo "2. Get your token from localStorage (styleup_user_auth)\n";
echo "3. Replace 'YOUR_TOKEN_HERE' in this file with your actual token\n";
echo "4. Run this script again\n\n";

echo "Or test via curl:\n";
echo "curl -X POST http://localhost/styleup/backend/api/orders/create.php \\\n";
echo "  -H \"Content-Type: application/json\" \\\n";
echo "  -H \"Authorization: Bearer YOUR_TOKEN\" \\\n";
echo "  -d '" . json_encode($testData) . "'\n";
?>
