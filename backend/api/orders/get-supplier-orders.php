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
    
    // Get supplier_id from user_id
    $stmt = $db->prepare("SELECT supplier_id FROM supplier WHERE user_id = :user_id");
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$supplier) {
        Response::error('Supplier not found', 404);
    }
    
    $supplier_id = $supplier['supplier_id'];
    
    // Get all orders containing this supplier's products
    $sql = "SELECT DISTINCT
                o.order_id,
                o.order_number,
                o.order_date,
                o.total_amount,
                o.status,
                o.shipping_method,
                o.created_at,
                c.full_name as customer_name,
                c.email as customer_email,
                c.phone as customer_phone,
                a.address_line,
                a.city,
                a.state,
                a.postal_code,
                a.country
            FROM orders o
            INNER JOIN order_item oi ON o.order_id = oi.order_id
            INNER JOIN products p ON oi.product_id = p.product_id
            INNER JOIN customer c ON o.customer_id = c.customer_id
            LEFT JOIN address a ON o.address_id = a.address_id
            WHERE p.supplier_id = :supplier_id
            ORDER BY o.created_at DESC";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':supplier_id', $supplier_id);
    $stmt->execute();
    
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get only this supplier's items for each order
    foreach ($orders as &$order) {
        $itemsSql = "SELECT 
                        oi.order_item_id,
                        oi.quantity,
                        oi.price,
                        p.product_id,
                        p.product_name,
                        p.description,
                        pi.image_url
                     FROM order_item oi
                     INNER JOIN products p ON oi.product_id = p.product_id
                     LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = TRUE
                     WHERE oi.order_id = :order_id AND p.supplier_id = :supplier_id";
        
        $itemsStmt = $db->prepare($itemsSql);
        $itemsStmt->bindParam(':order_id', $order['order_id']);
        $itemsStmt->bindParam(':supplier_id', $supplier_id);
        $itemsStmt->execute();
        
        $order['items'] = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Calculate supplier's portion of the order
        $supplier_total = 0;
        foreach ($order['items'] as $item) {
            $supplier_total += $item['price'] * $item['quantity'];
        }
        $order['supplier_total'] = $supplier_total;
    }
    
    Response::success($orders, 'Supplier orders retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get supplier orders error: " . $e->getMessage());
    Response::error('Failed to retrieve orders: ' . $e->getMessage(), 500);
}
?>
