<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Payments.class.php';

// The customer came back from Stripe's payment page: ask Stripe whether it was paid
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    $sessionId = $input['session_id'] ?? '';
    
    if (!is_string($sessionId) || !preg_match('/^cs_test_\w{10,240}$/D', $sessionId)) {
        Response::error('Payment not found', 404);
    }
    
    $order = Payments::refresh(Database::getInstance()->getConnection(), $sessionId);
    if (!$order) {
        Response::error('Payment not found', 404);
    }
    Response::success($order);
    
} catch (Exception $e) {
    error_log("Payment confirm error: " . $e->getMessage());
    Response::error('The payment could not be checked. Please try again in a moment', 502);
}
