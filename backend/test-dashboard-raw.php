<?php
// Test what the dashboard API actually returns
echo "Testing Dashboard Stats API Response\n";
echo "=====================================\n\n";

// Simulate the API call
$url = 'http://localhost/styleup-api/api/admin/dashboard-stats.php';

// You need to get a real token first - let's test the raw response
$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HEADER, true);

// Add a fake token to see what happens
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer test_token'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP Status Code: $httpCode\n\n";
echo "Raw Response:\n";
echo "-------------\n";
echo $response;
echo "\n-------------\n";

// Check if it's valid JSON
$headerSize = strpos($response, "\r\n\r\n");
if ($headerSize !== false) {
    $body = substr($response, $headerSize + 4);
    echo "\nBody only:\n";
    echo $body;
    echo "\n\n";
    
    $json = json_decode($body, true);
    if (json_last_error() === JSON_ERROR_NONE) {
        echo "✓ Valid JSON\n";
        print_r($json);
    } else {
        echo "✗ Invalid JSON: " . json_last_error_msg() . "\n";
    }
}
?>
