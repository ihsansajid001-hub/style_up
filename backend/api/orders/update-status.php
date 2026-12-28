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
    
    // Get input data
    $input = json_decode(file_get_contents('php://input'), true);
    
    // The supplier API sends camelCase
    $input['order_id'] = $input['order_id'] ?? $input['orderId'] ?? null;
    $input['status'] = strtoupper($input['status'] ?? '');
    
    if (empty($input['order_id'])) {
        Response::error('Order ID is required', 400);
    }
    
    if (empty($input['status'])) {
        Response::error('Status is required', 400);
    }
    
    $allowed_statuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
    if (!in_array($input['status'], $allowed_statuses)) {
        Response::error('Invalid status', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Admins may update any order, suppliers only orders with their products
    if ($payload['role'] !== 'ADMIN') {
        // Verify supplier owns products in this order
        $stmt = $db->prepare("SELECT supplier_id FROM supplier WHERE user_id = :user_id");
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
    
        if (!$supplier) {
            Response::error('Supplier not found', 404);
        }
    
        $supplier_id = $supplier['supplier_id'];
    
        // Check if supplier has products in this order
        $checkSql = "SELECT COUNT(*) as count FROM order_item oi
                     INNER JOIN products p ON oi.product_id = p.product_id
                     WHERE oi.order_id = :order_id AND p.supplier_id = :supplier_id";
        $checkStmt = $db->prepare($checkSql);
        $checkStmt->bindParam(':order_id', $input['order_id']);
        $checkStmt->bindParam(':supplier_id', $supplier_id);
        $checkStmt->execute();
        $result = $checkStmt->fetch(PDO::FETCH_ASSOC);
    
        if ($result['count'] == 0) {
            Response::error('You do not have permission to update this order', 403);
        }
    }
    
    // Start transaction
    $db->beginTransaction();
    
    OrderStatus::change($db, $input['order_id'], $input['status']);
    
    // Prepare comment/reason based on status
    $comment = $input['comment'] ?? $input['reason'] ?? null;
    
    // Update order status with comment
    if ($input['status'] === 'CANCELLED' && $comment) {
        $sql = "UPDATE orders SET status = :status, cancellation_reason = :comment WHERE order_id = :order_id";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':status', $input['status']);
        $stmt->bindParam(':comment', $comment);
        $stmt->bindParam(':order_id', $input['order_id']);
    } elseif ($input['status'] === 'REFUNDED' && $comment) {
        $sql = "UPDATE orders SET status = :status, refund_reason = :comment WHERE order_id = :order_id";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':status', $input['status']);
        $stmt->bindParam(':comment', $comment);
        $stmt->bindParam(':order_id', $input['order_id']);
    } else {
        $sql = "UPDATE orders SET status = :status";
        if ($comment) {
            $sql .= ", supplier_notes = :comment";
        }
        $sql .= " WHERE order_id = :order_id";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':status', $input['status']);
        if ($comment) {
            $stmt->bindParam(':comment', $comment);
        }
        $stmt->bindParam(':order_id', $input['order_id']);
    }
    $stmt->execute();
    
    // Get order details for notification
    $orderSql = "SELECT o.order_number, o.customer_id, c.user_id as customer_user_id 
                 FROM orders o
                 INNER JOIN customer c ON o.customer_id = c.customer_id
                 WHERE o.order_id = :order_id";
    $orderStmt = $db->prepare($orderSql);
    $orderStmt->bindParam(':order_id', $input['order_id']);
    $orderStmt->execute();
    $order = $orderStmt->fetch(PDO::FETCH_ASSOC);
    
    // Create notification for customer
    $notifSql = "INSERT INTO notifications (user_id, notification_type, title, message, is_read, created_at) 
                 VALUES (:user_id, :type, :title, :message, 0, NOW())";
    $notifStmt = $db->prepare($notifSql);
    
    $status_messages = [
        'PROCESSING' => 'Your order #' . $order['order_number'] . ' is now being processed',
        'SHIPPED' => 'Your order #' . $order['order_number'] . ' has been shipped',
        'DELIVERED' => 'Your order #' . $order['order_number'] . ' has been delivered',
        'CANCELLED' => 'Your order #' . $order['order_number'] . ' has been cancelled',
        'REFUNDED' => 'Your order #' . $order['order_number'] . ' has been refunded'
    ];
    
    $message = $status_messages[$input['status']] ?? 'Your order status has been updated';
    
    // Add comment/reason to message if provided
    if ($comment) {
        if ($input['status'] === 'CANCELLED') {
            $message .= '. Reason: ' . $comment;
        } elseif ($input['status'] === 'REFUNDED') {
            $message .= '. Reason: ' . $comment;
        } else {
            $message .= '. Note: ' . $comment;
        }
    }
    
    $title = 'Order Status Update';
    $type = 'ORDER_STATUS_UPDATE';
    
    $notifStmt->bindParam(':user_id', $order['customer_user_id']);
    $notifStmt->bindParam(':type', $type);
    $notifStmt->bindParam(':title', $title);
    $notifStmt->bindParam(':message', $message);
    $notifStmt->execute();
    
    $db->commit();
    
    Response::success([
        'order_id' => $input['order_id'],
        'status' => $input['status']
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
    Response::error('Failed to update order status: ' . $e->getMessage(), 500);
}
?>
