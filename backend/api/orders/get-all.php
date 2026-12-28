<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $tokenData = $auth->verifyToken($token);
    
    // Every customer's orders: admins only
    if (!$tokenData || $tokenData['role'] !== 'ADMIN') {
        Response::error('Unauthorized', 401);
    }
    
    $db = Database::getInstance()->getConnection();
    
    $sql = "SELECT o.*, c.full_name, c.email, c.phone,
                   a.address_line, a.city, a.state, a.postal_code, a.country,
                   (SELECT p.payment_status FROM payment p WHERE p.order_id = o.order_id
                    ORDER BY p.payment_id DESC LIMIT 1) AS payment_status
            FROM orders o
            LEFT JOIN customer c ON o.customer_id = c.customer_id
            LEFT JOIN address a ON o.address_id = a.address_id
            ORDER BY o.created_at DESC";
    
    $stmt = $db->prepare($sql);
    $stmt->execute();
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Add the products of each order
    $items = [];
    $stmt = $db->query("SELECT oi.order_id, oi.product_id, oi.quantity, oi.price, oi.status, oi.tracking_number,
                               COALESCE(oi.product_name, p.product_name) AS product_name,
                               (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = oi.product_id
                                ORDER BY pi.is_primary DESC, pi.image_id LIMIT 1) AS image_url
                        FROM order_item oi
                        LEFT JOIN products p ON oi.product_id = p.product_id");
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $item) {
        $items[$item['order_id']][] = $item;
    }
    foreach ($orders as &$order) {
        $order['items'] = $items[$order['order_id']] ?? [];
    }
    unset($order);
    
    Response::success(['orders' => $orders], 'Orders retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve orders: " . $e->getMessage());
    Response::serverError('Failed to retrieve orders');
}
?>
