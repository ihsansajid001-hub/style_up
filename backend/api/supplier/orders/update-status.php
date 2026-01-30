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
    
    if (empty($data['orderId']) || empty($data['status'])) {
        Response::error('Order ID and status are required', 400);
    }
    
    $validStatuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!in_array(strtoupper($data['status']), $validStatuses)) {
        Response::error('Invalid status', 400);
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
    
    // Update order status
    $stmt = $db->prepare("
        UPDATE orders 
        SET status = :status,
            updated_at = NOW()
        WHERE id = :order_id
    ");
    
    $stmt->execute([
        'status' => strtoupper($data['status']),
        'order_id' => $data['orderId']
    ]);
    
    // If status is SHIPPED, update shipped_at
    if (strtoupper($data['status']) === 'SHIPPED') {
        $stmt = $db->prepare("
            UPDATE orders 
            SET shipped_at = NOW()
            WHERE id = :order_id
        ");
        $stmt->execute(['order_id' => $data['orderId']]);
    }
    
    // If status is DELIVERED, update delivered_at
    if (strtoupper($data['status']) === 'DELIVERED') {
        $stmt = $db->prepare("
            UPDATE orders 
            SET delivered_at = NOW()
            WHERE id = :order_id
        ");
        $stmt->execute(['order_id' => $data['orderId']]);
    }
    
    // Create notification for customer
    $stmt = $db->prepare("
        INSERT INTO notifications (user_id, type, title, message, created_at)
        SELECT 
            user_id,
            'ORDER_UPDATE',
            'Order Status Updated',
            CONCAT('Your order #', order_number, ' status has been updated to ', :status),
            NOW()
        FROM orders
        WHERE id = :order_id
    ");
    $stmt->execute([
        'status' => $data['status'],
        'order_id' => $data['orderId']
    ]);
    
    Response::success(null, 'Order status updated successfully');
    
} catch (Exception $e) {
    Response::error('Failed to update order status: ' . $e->getMessage(), 500);
}
?>
