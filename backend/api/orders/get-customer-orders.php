<?php
// Prevent caching
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    // Get and verify token
    $token = str_replace('Bearer ', '', Auth::getAuthorizationHeader());
    
    if (!$token) {
        Response::error('Authorization token required', 401);
    }
    
    $auth = new Auth();
    $payload = $auth->verifyToken($token);
    
    if (!$payload) {
        Response::error('Invalid or expired token', 401);
    }
    
    $user_id = $payload['user_id'];
    
    $db = Database::getInstance()->getConnection();
    
    // First, get the customer_id from the user_id
    $customerSql = "SELECT customer_id FROM customer WHERE user_id = :user_id";
    $customerStmt = $db->prepare($customerSql);
    $customerStmt->bindParam(':user_id', $user_id);
    $customerStmt->execute();
    $customer = $customerStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$customer) {
        Response::success([], 'No customer profile found');
    }
    
    $customer_id = $customer['customer_id'];
    
    // Get all orders for this customer
    $sql = "SELECT 
                o.order_id,
                o.order_number,
                o.order_date,
                o.subtotal,
                o.discount_amount,
                o.shipping_amount,
                o.tax_amount,
                o.total_amount,
                o.currency,
                o.status,
                o.shipping_method,
                o.created_at,
                o.customer_id,
                o.address_id,
                o.cancellation_reason,
                o.refund_reason,
                o.supplier_notes,
                o.tracking_number,
                o.carrier,
                o.address_line,
                o.city,
                o.state,
                o.postal_code,
                o.country,
                p.payment_status,
                p.method as payment_method
            FROM orders o
            LEFT JOIN payment p ON p.payment_id = (SELECT MAX(payment_id) FROM payment WHERE order_id = o.order_id)
            WHERE o.customer_id = :customer_id
            ORDER BY o.created_at DESC";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':customer_id', $customer_id);
    $stmt->execute();
    
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // The items of all orders in one go
    $itemsStmt = $db->prepare("SELECT 
                        oi.order_id,
                        oi.order_item_id,
                        oi.quantity,
                        oi.price,
                        oi.product_id,
                        COALESCE(oi.product_name, p.product_name) as product_name,
                        oi.status,
                        oi.tracking_number,
                        oi.carrier,
                        p.description,
                        s.business_name as supplier_name,
                        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.product_id
                         ORDER BY pi.is_primary DESC, pi.image_id LIMIT 1) as image_url
                     FROM order_item oi
                     INNER JOIN orders o ON oi.order_id = o.order_id
                     LEFT JOIN products p ON oi.product_id = p.product_id
                     LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
                     WHERE o.customer_id = :customer_id
                     ORDER BY oi.order_item_id");
    $itemsStmt->execute(['customer_id' => $customer_id]);
    $items = [];
    foreach ($itemsStmt->fetchAll(PDO::FETCH_ASSOC) as $item) {
        $items[$item['order_id']][] = $item;
    }
    
    foreach ($orders as &$order) {
        $order['items'] = $items[$order['order_id']] ?? [];
        
        // Every supplier adds their own tracking number, so one order can have several
        $numbers = array_unique(array_filter(array_column($order['items'], 'tracking_number')));
        if ($numbers) {
            $order['tracking_number'] = implode(', ', $numbers);
            $order['carrier'] = implode(', ', array_unique(array_filter(array_column($order['items'], 'carrier'))));
        }
    }
    
    Response::success($orders, 'Orders retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get customer orders error: " . $e->getMessage());
    Response::serverError('Failed to retrieve orders');
}
?>
