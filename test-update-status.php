<?php
// Test update order status
require_once 'backend/includes/Auth.class.php';
require_once 'backend/config/database.php';

// Create a token for supplier (user_id 1)
$auth = new Auth();
$token = $auth->generateToken(1, 'supplier@styleup.com', 'SUPPLIER');

echo "Testing order status update...\n\n";
echo "Token: $token\n\n";

// Test updating order 6 to SHIPPED
$url = 'http://localhost/styleup/backend/api/orders/update-status.php';
$data = json_encode([
    'order_id' => 6,
    'status' => 'SHIPPED'
]);

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'PUT');
curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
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
echo "\n\n";

// Check if notification was created
$db = Database::getInstance()->getConnection();
$stmt = $db->query("SELECT * FROM notifications ORDER BY created_at DESC LIMIT 1");
$notification = $stmt->fetch(PDO::FETCH_ASSOC);

if ($notification) {
    echo "✅ Notification created:\n";
    echo "  User ID: " . $notification['user_id'] . "\n";
    echo "  Type: " . $notification['type'] . "\n";
    echo "  Title: " . $notification['title'] . "\n";
    echo "  Message: " . $notification['message'] . "\n";
} else {
    echo "❌ No notification created\n";
}
?>
