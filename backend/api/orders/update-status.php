<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/OrderStatus.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $userData = $auth->verifyToken(Auth::getAuthorizationHeader());
    
    if (!$userData) {
        Response::unauthorized('Invalid or expired token');
    }
    
    // Admins change the whole order, suppliers only their own items
    $isAdmin = $userData['role'] === 'ADMIN';
    if (!$isAdmin && ($userData['role'] !== 'SUPPLIER' || !$userData['supplier_id'])) {
        Response::forbidden('You do not have permission to update orders');
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $orderId = $input['order_id'] ?? $input['orderId'] ?? null;
    $status = strtoupper((string)($input['status'] ?? ''));
    $comment = trim((string)($input['comment'] ?? $input['reason'] ?? ''));
    
    if (empty($orderId)) {
        Response::error('Order ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    if (!$isAdmin) {
        $stmt = $db->prepare("SELECT COUNT(*) FROM order_item oi
                              INNER JOIN products p ON oi.product_id = p.product_id
                              WHERE oi.order_id = :order_id AND p.supplier_id = :supplier_id");
        $stmt->execute(['order_id' => $orderId, 'supplier_id' => $userData['supplier_id']]);
        
        if (!$stmt->fetchColumn()) {
            Response::forbidden('You do not have permission to update this order');
        }
    }
    
    $db->beginTransaction();
    
    $orderStatus = OrderStatus::change($db, $orderId, $status, $isAdmin ? null : $userData['supplier_id']);
    $wholeOrder = $orderStatus === $status;
    
    if ($comment !== '') {
        // A reason belongs to the order only when all of it was cancelled or refunded
        $columns = ['CANCELLED' => 'cancellation_reason', 'REFUNDED' => 'refund_reason'];
        $column = $wholeOrder && isset($columns[$status]) ? $columns[$status] : 'supplier_notes';
        $stmt = $db->prepare("UPDATE orders SET $column = :comment WHERE order_id = :order_id");
        $stmt->execute(['comment' => $comment, 'order_id' => $orderId]);
    }
    
    $stmt = $db->prepare("SELECT o.order_number, c.user_id FROM orders o
                          LEFT JOIN customer c ON o.customer_id = c.customer_id
                          WHERE o.order_id = :order_id");
    $stmt->execute(['order_id' => $orderId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);
    
    $texts = [
        'PENDING' => 'is waiting to be processed',
        'PROCESSING' => 'is now being processed',
        'SHIPPED' => 'has been shipped',
        'DELIVERED' => 'has been delivered',
        'CANCELLED' => 'has been cancelled',
        'REFUNDED' => 'has been refunded'
    ];
    $message = ($wholeOrder ? 'Your order #' : 'Part of your order #') . $order['order_number'] . ' ' . $texts[$status];
    if ($comment !== '') {
        $message .= (in_array($status, OrderStatus::CLOSED, true) ? '. Reason: ' : '. Note: ') . $comment;
    }
    
    // Guests have no account to notify
    if ($order['user_id']) {
        $stmt = $db->prepare("INSERT INTO notifications (user_id, notification_type, title, message, order_id, is_read, created_at)
                              VALUES (:user_id, 'ORDER_STATUS_UPDATE', 'Order Status Update', :message, :order_id, 0, NOW())");
        $stmt->execute(['user_id' => $order['user_id'], 'message' => $message, 'order_id' => $orderId]);
    }
    
    $db->commit();
    
    Response::success([
        'order_id' => $orderId,
        'status' => $status,
        'order_status' => $orderStatus
    ], 'Order status updated successfully');
    
} catch (InvalidArgumentException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Update order status error: " . $e->getMessage());
    Response::serverError('Failed to update order status');
}
