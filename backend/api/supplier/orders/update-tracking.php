<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $userData = $auth->verifyToken(Auth::getAuthorizationHeader());
    
    if (!$userData || $userData['role'] !== 'SUPPLIER' || !$userData['supplier_id']) {
        Response::error('Unauthorized - Supplier access required', 401);
    }
    
    $supplierId = $userData['supplier_id'];
    $db = Database::getInstance()->getConnection();
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['orderId']) || empty($data['trackingNumber'])) {
        Response::error('Order ID and tracking number are required', 400);
    }
    
    // The supplier must have at least one product in this order
    $stmt = $db->prepare("
        SELECT o.order_number, c.user_id as customer_user_id
        FROM orders o
        LEFT JOIN customer c ON o.customer_id = c.customer_id
        INNER JOIN order_item oi ON oi.order_id = o.order_id
        INNER JOIN products p ON oi.product_id = p.product_id
        WHERE o.order_id = :order_id AND p.supplier_id = :supplier_id AND o.status <> 'UNPAID'
        LIMIT 1
    ");
    $stmt->execute(['order_id' => $data['orderId'], 'supplier_id' => $supplierId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$order) {
        Response::error('Order not found or access denied', 403);
    }
    
    $db->beginTransaction();
    
    $stmt = $db->prepare("
        UPDATE order_item SET tracking_number = :tracking_number, carrier = :carrier
        WHERE order_id = :order_id AND product_id IN (SELECT product_id FROM products WHERE supplier_id = :supplier_id)
    ");
    $stmt->execute([
        'tracking_number' => $data['trackingNumber'],
        'carrier' => $data['carrier'] ?? null,
        'order_id' => $data['orderId'],
        'supplier_id' => $supplierId
    ]);
    
    // Guests have no account to notify
    if ($order['customer_user_id']) {
        $stmt = $db->prepare("
            INSERT INTO notifications (user_id, notification_type, title, message, order_id, is_read, created_at)
            VALUES (:user_id, 'TRACKING_UPDATE', 'Tracking Number Added', :message, :order_id, 0, NOW())
        ");
        $stmt->execute([
            'user_id' => $order['customer_user_id'],
            'message' => "Tracking number {$data['trackingNumber']} has been added to your order #{$order['order_number']}",
            'order_id' => $data['orderId']
        ]);
    }
    
    $db->commit();
    
    Response::success(null, 'Tracking number updated successfully');
    
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Update tracking error: " . $e->getMessage());
    Response::serverError('Failed to update tracking number');
}
