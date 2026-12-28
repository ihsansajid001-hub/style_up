<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/ActivityLogger.class.php';
require_once __DIR__ . '/../../includes/OrderService.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $userData = $auth->validateToken();
    
    if (!$userData) {
        Response::unauthorized('Invalid or expired token');
    }
    if ($userData['role'] !== 'CUSTOMER') {
        Response::forbidden('Only customers can place orders');
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $order = OrderService::place(Database::getInstance()->getConnection(), $userData['user_id'], is_array($input) ? $input : []);
    
    (new ActivityLogger())->logOrderAction($userData['user_id'], 'customer', 'placed', $order['order_number'], $order['order_id']);
    
    // total_amount is the name the order lists use
    Response::success($order + ['total_amount' => $order['total']], 'Order placed successfully');
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Create order error: " . $e->getMessage());
    Response::serverError('Failed to create order');
}
