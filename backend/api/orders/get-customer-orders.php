<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    // Get and verify token
    $headers = getallheaders();
    $token = isset($headers['Authorization']) ? str_replace('Bearer ', '', $headers['Authorization']) : null;
    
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
    
    // Get all orders for this user
    $sql = "SELECT 
                o.id as order_id,
                o.order_number,
                o.created_at as order_date,
                o.total as total_amount,
                o.status,
                o.payment_method as shipping_method,
                o.created_at,
                o.shipping_address
            FROM orders o
            WHERE o.user_id = :user_id
            ORDER BY o.created_at DESC";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Parse shipping address and get items for each order
    foreach ($orders as &$order) {
        // Parse shipping address JSON
        if ($order['shipping_address']) {
            $address_data = json_decode($order['shipping_address'], true);
            $order['address_line'] = '';
            $order['city'] = '';
            $order['state'] = '';
            $order['postal_code'] = '';
            $order['country'] = '';
        }
        
        $itemsSql = "SELECT 
                        oi.id as order_item_id,
                        oi.quantity,
                        oi.price,
                        oi.product_id,
                        oi.product_name,
                        p.description,
                        p.image_url,
                        oi.supplier_id,
                        s.business_name as supplier_name
                     FROM order_items oi
                     LEFT JOIN products p ON oi.product_id = p.id
                     LEFT JOIN suppliers s ON oi.supplier_id = s.id
                     WHERE oi.order_id = :order_id";
        
        $itemsStmt = $db->prepare($itemsSql);
        $itemsStmt->bindParam(':order_id', $order['order_id']);
        $itemsStmt->execute();
        
        $order['items'] = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    Response::success($orders, 'Orders retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get customer orders error: " . $e->getMessage());
    Response::error('Failed to retrieve orders: ' . $e->getMessage(), 500);
}
?>
