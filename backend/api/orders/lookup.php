<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

// Shows an order to someone without an account who knows its number and email address
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    $number = is_string($input['order_number'] ?? null) ? strtoupper(ltrim(trim($input['order_number']), '#')) : '';
    $email = is_string($input['email'] ?? null) ? trim($input['email']) : '';
    
    if ($number === '' || $email === '') {
        Response::error('The order number and email address are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    $stmt = $db->prepare("SELECT o.order_id, o.order_number, o.created_at, o.status, o.subtotal, o.shipping_amount, o.tax_amount,
                                 o.total_amount, o.currency, o.shipping_method, o.city, o.country, p.payment_status, p.method as payment_method
                          FROM orders o
                          LEFT JOIN payment p ON p.payment_id = (SELECT MAX(payment_id) FROM payment WHERE order_id = o.order_id)
                          WHERE o.order_number = :order_number AND LOWER(o.contact_email) = LOWER(:email)");
    $stmt->execute(['order_number' => $number, 'email' => $email]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // The same answer for a wrong number and a wrong address, so nobody can look up who ordered
    if (!$order) {
        Response::error('No order found with this number and email address', 404);
    }
    
    $stmt = $db->prepare("SELECT oi.product_name, oi.quantity, oi.price, oi.status, oi.tracking_number, oi.carrier,
                                 (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = oi.product_id
                                  ORDER BY pi.is_primary DESC, pi.image_id LIMIT 1) as image_url
                          FROM order_item oi WHERE oi.order_id = :order_id ORDER BY oi.order_item_id");
    $stmt->execute(['order_id' => $order['order_id']]);
    unset($order['order_id']);
    
    Response::success($order + ['items' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    
} catch (Exception $e) {
    error_log("Order lookup error: " . $e->getMessage());
    Response::serverError('Failed to look up the order');
}
