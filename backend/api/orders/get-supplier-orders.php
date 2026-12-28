<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/OrderStatus.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $userData = $auth->verifyToken(Auth::getAuthorizationHeader());
    
    if (!$userData || $userData['role'] !== 'SUPPLIER' || !$userData['supplier_id']) {
        Response::unauthorized('Supplier access required');
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Suppliers only see their own items, and no totals of the whole order
    $stmt = $db->prepare("
        SELECT o.order_id, o.order_number, o.order_date, o.shipping_method, o.created_at, o.currency,
               c.full_name as customer_name, c.email as customer_email, c.phone as customer_phone,
               a.address_line, a.city, a.state, a.postal_code, a.country,
               oi.order_item_id, oi.product_id, oi.quantity, oi.price, oi.status as item_status,
               oi.tracking_number, oi.carrier, COALESCE(oi.product_name, p.product_name) as product_name, p.description,
               (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.product_id
                ORDER BY pi.is_primary DESC, pi.image_id LIMIT 1) as image_url
        FROM order_item oi
        INNER JOIN products p ON oi.product_id = p.product_id
        INNER JOIN orders o ON oi.order_id = o.order_id
        INNER JOIN customer c ON o.customer_id = c.customer_id
        LEFT JOIN address a ON o.address_id = a.address_id
        WHERE p.supplier_id = :supplier_id
        ORDER BY o.created_at DESC, o.order_id DESC, oi.order_item_id
    ");
    $stmt->execute(['supplier_id' => $userData['supplier_id']]);
    
    $itemColumns = array_flip(['order_item_id', 'product_id', 'quantity', 'price', 'item_status', 'product_name', 'description', 'image_url']);
    $orders = [];
    
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $id = $row['order_id'];
        $orders[$id] = $orders[$id] ?? array_diff_key($row, $itemColumns) + ['items' => [], 'supplier_total' => 0];
        $orders[$id]['items'][] = array_intersect_key($row, $itemColumns);
        $orders[$id]['supplier_total'] = round($orders[$id]['supplier_total'] + $row['price'] * $row['quantity'], 2);
    }
    
    foreach ($orders as &$order) {
        $order['status'] = OrderStatus::combine(array_column($order['items'], 'item_status'));
    }
    unset($order);
    
    Response::success(array_values($orders), 'Supplier orders retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get supplier orders error: " . $e->getMessage());
    Response::serverError('Failed to retrieve orders');
}
