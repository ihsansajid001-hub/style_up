<?php
/**
 * Mark All Notifications as Read API
 */

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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
    
    // Mark all notifications as read for this user
    $stmt = $db->prepare("
        UPDATE notifications 
        SET is_read = 1 
        WHERE user_id = :user_id 
        AND is_read = 0
    ");
    
    $stmt->execute(['user_id' => $user_id]);
    
    $count = $stmt->rowCount();
    
    Response::success([
        'marked_count' => $count
    ], "Marked {$count} notifications as read");
    
} catch (Exception $e) {
    error_log("Mark all notifications as read error: " . $e->getMessage());
    Response::error('Failed to mark notifications as read: ' . $e->getMessage(), 500);
}
?>
