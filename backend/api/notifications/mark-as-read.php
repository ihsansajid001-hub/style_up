<?php
/**
 * Mark Notification as Read API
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
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['notification_id'])) {
        Response::error('Notification ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Mark notification as read (only if it belongs to this user)
    $stmt = $db->prepare("
        UPDATE notifications 
        SET is_read = 1 
        WHERE notification_id = :notification_id 
        AND user_id = :user_id
    ");
    
    $stmt->execute([
        'notification_id' => $input['notification_id'],
        'user_id' => $user_id
    ]);
    
    if ($stmt->rowCount() === 0) {
        Response::error('Notification not found or already read', 404);
    }
    
    Response::success(null, 'Notification marked as read');
    
} catch (Exception $e) {
    error_log("Mark notification as read error: " . $e->getMessage());
    Response::error('Failed to mark notification as read: ' . $e->getMessage(), 500);
}
?>
