<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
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
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['orderId']) || empty($data['trackingNumber'])) {
        Response::error('Order ID and tracking number are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Verify supplier owns products in this order
    $stmt = $db->prepare("
        SELECT s.id 
        FROM suppliers s
        INNER JOIN order_items oi ON s.id = oi.supplier_id
        WHERE s.user_id = :user_id AND oi.order_id = :order_id
        LIMIT 1
    ");
    $stmt->execute([
        'user_id' => $userData['id'],
        'order_id' => $data['orderId']
    ]);
    
    if (!$stmt->fetch()) {
        Response::error('Unauthorized - Order not found or access denied', 403);
    }
    
    // Update tracking number
    $stmt = $db->prepare("
        UPDATE orders 
        SET tracking_number = :tracking_number,
            carrier = :carrier,
            updated_at = NOW()
        WHERE id = :order_id
    ");
    
    $stmt->execute([
        'tracking_number' => $data['trackingNumber'],
        'carrier' => $data['carrier'] ?? null,
        'order_id' => $data['orderId']
    ]);
    
    // Create notification for customer
    $stmt = $db->prepare("
        INSERT INTO notifications (user_id, type, title, message, created_at)
        SELECT 
            user_id,
            'TRACKING_UPDATE',
            'Tracking Number Added',
            CONCAT('Tracking number ', :tracking_number, ' has been added to your order #', order_number),
            NOW()
        FROM orders
        WHERE id = :order_id
    ");
    $stmt->execute([
        'tracking_number' => $data['trackingNumber'],
        'order_id' => $data['orderId']
    ]);
    
    Response::success(null, 'Tracking number updated successfully');
    
} catch (Exception $e) {
    Response::error('Failed to update tracking number: ' . $e->getMessage(), 500);
}
?>
