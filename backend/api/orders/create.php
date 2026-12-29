<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/ActivityLogger.class.php';
require_once __DIR__ . '/../../includes/OrderService.class.php';
require_once __DIR__ . '/../../includes/Payments.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // Without a login it is a guest order. A login that expired is an error, not a guest.
    $userData = null;
    if (Auth::getAuthorizationHeader() !== '') {
        $userData = (new Auth())->validateToken();
        if (!$userData) {
            Response::unauthorized('Your login has expired. Please log in again');
        }
        if ($userData['role'] !== 'CUSTOMER') {
            Response::forbidden('Only customers can place orders');
        }
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $input = is_array($input) ? $input : [];
    if (($input['payment_method'] ?? '') === 'STRIPE' && !StripeClient::isConfigured()) {
        Response::error('Online payment is not available at the moment', 503);
    }
    
    $db = Database::getInstance()->getConnection();
    Payments::releaseExpired($db);
    
    $order = OrderService::place($db, $userData['user_id'] ?? null, $input);
    $payment = $order['status'] === 'UNPAID' ? Payments::start($db, $order) : [];
    
    if ($userData) {
        (new ActivityLogger())->logOrderAction($userData['user_id'], 'customer', 'placed', $order['order_number'], $order['order_id']);
    }
    
    // total_amount is the name the order lists use
    Response::success($order + $payment + ['total_amount' => $order['total']], 'Order placed successfully');
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (StripeException $e) {
    error_log("Stripe error: " . $e->getMessage());
    Response::error('The payment page could not be opened. Nothing was ordered, please try again', 502);
} catch (Exception $e) {
    error_log("Create order error: " . $e->getMessage());
    Response::serverError('Failed to create order');
}
