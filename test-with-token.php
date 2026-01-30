<?php
// Test orders endpoint with a real token
require_once 'backend/includes/Auth.class.php';

// Create a token for user_id 3 (customer)
$auth = new Auth();
$token = $auth->generateToken(3, 'customer@styleup.com', 'CUSTOMER');

echo "Generated token for customer@styleup.com\n";
echo "Token: $token\n\n";

// Test the endpoint
$url = 'http://localhost/styleup/backend/api/orders/get-customer-orders.php';
$ch = curl_init($url);

curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $token,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP Code: $httpCode\n";
echo "Response:\n";
echo $response;
echo "\n";
?>
