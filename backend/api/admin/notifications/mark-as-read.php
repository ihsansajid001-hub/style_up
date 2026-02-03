<?php
/**
 * Mark Admin Notification as Read API
 */

require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::error('Method not allowed', 405);
}

try {
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $tokenData = $auth->verifyToken($token);
    
    if (!$tokenData || $tokenData['type'] !== 'admin') {
        Response::error('Unauthorized', 401);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    $db = Database::getInstance()->getConnection();
    
    if (isset($input['notification_id'])) {
        // Mark single notification as read
        $sql = "UPDATE notifications SET is_read = TRUE WHERE notification_id = :notification_id";
        $stmt = $db->prepare($sql);
        $stmt->execute(['notification_id' => $input['notification_id']]);
    } else {
        // Mark all admin notifications as read
        $sql = "UPDATE notifications SET is_read = TRUE 
                WHERE notification_type IN (
                    'NEW_USER_REGISTRATION',
                    'NEW_SUPPLIER_SIGNUP',
                    'NEW_PRODUCT_SUBMISSION',
                    'PRODUCT_PENDING_APPROVAL',
                    'SUPPLIER_PENDING_APPROVAL',
                    'SYSTEM_NOTIFICATION',
                    'ADMIN_NOTIFICATION'
                ) OR user_id IS NULL";
        $stmt = $db->prepare($sql);
        $stmt->execute();
    }
    
    Response::success(null, 'Notification(s) marked as read');
    
} catch (Exception $e) {
    error_log("Mark notification as read error: " . $e->getMessage());
    Response::error('Failed to mark notification as read: ' . $e->getMessage(), 500);
}
