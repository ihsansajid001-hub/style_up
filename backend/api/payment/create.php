<?php
/**
 * Create Payment Record API
 * Records a payment transaction for an order
 */

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

// Verify authentication
$auth = new Auth();
$user = $auth->validateToken();

if (!$user) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

// Get request data
$data = json_decode(file_get_contents('php://input'), true);

// Validate required fields
if (!isset($data['order_id']) || !isset($data['payment_method_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit();
}

try {
    $db = Database::getInstance();
    $conn = $db->getConnection();

    // Verify the order belongs to this user
    $stmt = $conn->prepare("
        SELECT o.order_id, o.total_amount, c.customer_id
        FROM orders o
        JOIN customer c ON o.customer_id = c.customer_id
        WHERE o.order_id = :order_id AND c.user_id = :user_id
    ");
    $stmt->execute([
        'order_id' => $data['order_id'],
        'user_id' => $user['user_id']
    ]);

    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Order not found or access denied']);
        exit();
    }

    // Verify the payment method belongs to this customer
    $stmt = $conn->prepare("
        SELECT payment_type FROM payment_method
        WHERE payment_method_id = :id AND customer_id = :customer_id
    ");
    $stmt->execute(['id' => $data['payment_method_id'], 'customer_id' => $order['customer_id']]);
    $payment_type = $stmt->fetchColumn();

    if (!$payment_type) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Payment method not found or access denied']);
        exit();
    }

    // An order is paid once
    $stmt = $conn->prepare("SELECT payment_id FROM payment WHERE order_id = :order_id AND payment_status IN ('PENDING', 'COMPLETED')");
    $stmt->execute(['order_id' => $data['order_id']]);

    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'This order already has a payment']);
        exit();
    }

    // Insert payment record. The amount and status are decided here, not by the browser.
    // Payments are simulated: connect a real payment provider before selling anything.
    $stmt = $conn->prepare("
        INSERT INTO payment 
        (order_id, payment_method_id, subtotal, payment_status, refund_amount)
        VALUES 
        (:order_id, :payment_method_id, :subtotal, :payment_status, :refund_amount)
    ");

    $stmt->execute([
        'order_id' => $data['order_id'],
        'payment_method_id' => $data['payment_method_id'],
        'subtotal' => $order['total_amount'],
        'payment_status' => $payment_type === 'CASH_ON_DELIVERY' ? 'PENDING' : 'COMPLETED',
        'refund_amount' => 0.00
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
        'message' => 'Failed to record payment'
    ]);
}
