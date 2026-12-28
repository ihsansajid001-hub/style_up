<?php
/**
 * Get Supplier Notifications API
 * Fetches REAL notifications for suppliers only
 */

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
    
    if (!$payload || $payload['role'] !== 'SUPPLIER') {
        Response::error('Invalid or expired token', 401);
    }
    
    $user_id = $payload['user_id'];
    
    $db = Database::getInstance()->getConnection();
    
    // Get supplier_id from user_id
    $stmt = $db->prepare("SELECT supplier_id FROM supplier WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $user_id]);
    $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$supplier) {
        Response::error('Supplier not found', 404);
    }
    
    $supplier_id = $supplier['supplier_id'];
    
    // Get REAL notifications for this supplier
    // Types: SUPPLIER_APPROVED, PRODUCT_APPROVED, PRODUCT_REJECTED, ORDER_PLACED, ORDER_UPDATED, PRODUCT_RESTORED
    $sql = "SELECT 
                n.notification_id,
                n.notification_type,
                n.title,
                n.message,
                n.is_read,
                n.created_at,
                n.order_id,
                n.product_id,
                o.order_number,
                p.product_name
            FROM notifications n
            LEFT JOIN orders o ON n.order_id = o.order_id
            LEFT JOIN products p ON n.product_id = p.product_id
            WHERE n.user_id = :user_id
            AND n.notification_type IN (
                'SUPPLIER_APPROVED',
                'PRODUCT_APPROVED', 
                'PRODUCT_REJECTED',
                'PRODUCT_RESTORED',
                'PRODUCT_DELETED',
                'ORDER_PLACED',
                'ORDER_UPDATED',
                'ORDER_CANCELLED',
                'SYSTEM_NOTIFICATION'
            )
            ORDER BY n.created_at DESC
            LIMIT 50";
    
    $stmt = $db->prepare($sql);
    $stmt->execute(['user_id' => $user_id]);
    
    $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format notifications for frontend
    $formattedNotifications = array_map(function($notif) {
        $type = 'alert';
        if (strpos($notif['notification_type'], 'ORDER') !== false) {
            $type = 'order';
        } elseif (strpos($notif['notification_type'], 'PRODUCT') !== false) {
            $type = 'product';
        } elseif (strpos($notif['notification_type'], 'APPROVED') !== false) {
            $type = 'review';
        }
        
        return [
            'id' => (string)$notif['notification_id'],
            'type' => $type,
            'title' => $notif['title'] ?? ucwords(strtolower(str_replace('_', ' ', $notif['notification_type']))),
            'message' => $notif['message'],
            'timestamp' => $notif['created_at'],
            'read' => (bool)$notif['is_read'],
            'data' => [
                'orderId' => $notif['order_number'],
                'productId' => $notif['product_id'],
                'productName' => $notif['product_name']
            ]
        ];
    }, $notifications);
    
    // Get unread count
    $countSql = "SELECT COUNT(*) as unread_count 
                 FROM notifications 
                 WHERE user_id = :user_id 
                 AND is_read = 0
                 AND notification_type IN (
                     'SUPPLIER_APPROVED',
                     'PRODUCT_APPROVED', 
                     'PRODUCT_REJECTED',
                     'PRODUCT_RESTORED',
                'PRODUCT_DELETED',
                     'ORDER_PLACED',
                     'ORDER_UPDATED',
                     'ORDER_CANCELLED',
                     'SYSTEM_NOTIFICATION'
                 )";
    $countStmt = $db->prepare($countSql);
    $countStmt->execute(['user_id' => $user_id]);
    $count = $countStmt->fetch(PDO::FETCH_ASSOC);
    
    Response::success([
        'notifications' => $formattedNotifications,
        'unread_count' => (int)$count['unread_count']
    ], 'Supplier notifications retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get supplier notifications error: " . $e->getMessage());
    Response::error('Failed to retrieve notifications: ' . $e->getMessage(), 500);
}
?>
