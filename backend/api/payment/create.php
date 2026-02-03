<?php
/**
 * Create Payment Record API
 * Records a payment transaction for an order
 */

header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../config/database.php';
require_once '../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

// Verify authentication
$auth = new Auth();
$user = $auth->verify();

if (!$user) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

// Get request data
$data = json_decode(file_get_contents('php://input'), true);

// Validate required fields
if (!isset($data['order_id']) || !isset($data['payment_method_id']) || !isset($data['subtotal'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit();
}

try {
    $db = Database::getInstance();
    $conn = $db->getConnection();

    // Verify the order belongs to this user
    $stmt = $conn->prepare("
        SELECT o.order_id 
        FROM orders o
        JOIN customer c ON o.customer_id = c.customer_id
        WHERE o.order_id = :order_id AND c.user_id = :user_id
    ");
    $stmt->execute([
        'order_id' => $data['order_id'],
        'user_id' => $user['user_id']
    ]);

    if (!$stmt->fetch()) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Order not found or access denied']);
        exit();
    }

    // Insert payment record
    $stmt = $conn->prepare("
        INSERT INTO payment 
        (order_id, payment_method_id, subtotal, payment_status, refund_amount)
        VALUES 
        (:order_id, :payment_method_id, :subtotal, :payment_status, :refund_amount)
    ");

    $stmt->execute([
        'order_id' => $data['order_id'],
        'payment_method_id' => $data['payment_method_id'],
        'subtotal' => $data['subtotal'],
        'payment_status' => $data['payment_status'] ?? 'COMPLETED',
        'refund_amount' => $data['refund_amount'] ?? 0.00
    ]);

    $payment_id = $conn->lastInsertId();

    // Get the created payment
    $stmt = $conn->prepare("SELECT * FROM payment WHERE payment_id = :id");
    $stmt->execute(['id' => $payment_id]);
    $payment = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Payment recorded successfully',
        'data' => $payment
    ]);

} catch (PDOException $e) {
    error_log("Payment creation error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to record payment',
        'error' => $e->getMessage()
    ]);
}
