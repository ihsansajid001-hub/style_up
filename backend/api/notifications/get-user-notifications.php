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
    
    // Get all notifications for this user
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
            ORDER BY n.created_at DESC
            LIMIT 50";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    
    $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get unread count
    $countSql = "SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = :user_id AND is_read = FALSE";
    $countStmt = $db->prepare($countSql);
    $countStmt->bindParam(':user_id', $user_id);
    $countStmt->execute();
    $count = $countStmt->fetch(PDO::FETCH_ASSOC);
    
    Response::success([
        'notifications' => $notifications,
        'unread_count' => $count['unread_count']
    ], 'Notifications retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get notifications error: " . $e->getMessage());
    Response::serverError('Failed to retrieve notifications');
}
?>
