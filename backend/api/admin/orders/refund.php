<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';
require_once __DIR__ . '/../../../includes/ActivityLogger.class.php';
require_once __DIR__ . '/../../../includes/Payments.class.php';

// Pays a whole order back through Stripe
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $adminData = (new Auth())->verifyAdminToken(Auth::getAuthorizationHeader());
    if (!$adminData) {
        Response::error('Unauthorized', 401);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $orderId = filter_var($input['order_id'] ?? null, FILTER_VALIDATE_INT);
    $reason = is_string($input['reason'] ?? null) ? trim($input['reason']) : '';
    if (!$orderId) {
        Response::error('Order ID is required', 400);
    }
    
    Payments::refund(Database::getInstance()->getConnection(), $orderId, $reason);
    (new ActivityLogger())->logAdminActivity($adminData['user_id'], 'ORDER_REFUNDED', "Refunded order $orderId through Stripe", $orderId);
    
    Response::success(['order_id' => $orderId, 'status' => 'REFUNDED'], 'The customer gets the money back');
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (StripeException $e) {
    error_log("Refund error: " . $e->getMessage());
    Response::error('Stripe did not refund this order: ' . $e->getMessage(), 502);
} catch (Exception $e) {
    error_log("Refund error: " . $e->getMessage());
    Response::serverError('Failed to refund the order');
}
