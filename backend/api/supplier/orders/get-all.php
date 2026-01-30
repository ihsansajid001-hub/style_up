<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify supplier token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData || $userData['role'] !== 'SUPPLIER') {
        Response::error('Unauthorized - Supplier access required', 401);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get supplier ID
    $stmt = $db->prepare("SELECT id FROM suppliers WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['id']]);
    $supplier = $stmt->fetch();
    
    if (!$supplier) {
        Response::error('Supplier not found', 404);
    }
    
    $supplierId = $supplier['id'];
    
    // Get all orders containing this supplier's products
    $query = "
        SELECT DISTINCT
            o.id,
            o.order_number,
            o.user_id,
            o.status,
            o.payment_status,
            o.payment_method,
            o.subtotal,
            o.tax,
            o.shipping_cost,
            o.total,
            o.shipping_address,
            o.tracking_number,
            o.created_at,
            u.first_name,
            u.last_name,
            u.email,
            u.phone
        FROM orders o
        INNER JOIN order_items oi ON o.id = oi.order_id
        INNER JOIN users u ON o.user_id = u.id
        WHERE oi.supplier_id = :supplier_id
        ORDER BY o.created_at DESC
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['supplier_id' => $supplierId]);
    $orders = $stmt->fetchAll();
    
    // Get order items for each order
    foreach ($orders as &$order) {
        $stmt = $db->prepare("
            SELECT 
                oi.*,
                p.name as product_name,
                p.main_image,
                p.sku
            FROM order_items oi
            LEFT JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = :order_id AND oi.supplier_id = :supplier_id
        ");
        $stmt->execute([
            'order_id' => $order['id'],
            'supplier_id' => $supplierId
        ]);
        $order['items'] = $stmt->fetchAll();
        
        // Decode shipping address JSON
        $order['shipping_address'] = json_decode($order['shipping_address'], true);
    }
    
    Response::success($orders, 'Orders retrieved successfully');
    
} catch (Exception $e) {
    Response::error('Failed to retrieve orders: ' . $e->getMessage(), 500);
}
?>
