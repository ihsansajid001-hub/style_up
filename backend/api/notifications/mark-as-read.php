<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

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
    
    $db = Database::getInstance()->getConnection();
    
    if (isset($input['notification_id'])) {
        // Mark single notification as read
        $sql = "UPDATE notifications SET is_read = TRUE WHERE notification_id = :notification_id AND user_id = :user_id";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':notification_id', $input['notification_id']);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
    } else {
        // Mark all notifications as read
        $sql = "UPDATE notifications SET is_read = TRUE WHERE user_id = :user_id";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
    }
    
    Response::success([], 'Notification(s) marked as read');
    
} catch (Exception $e) {
    error_log("Mark notification as read error: " . $e->getMessage());
    Response::error('Failed to mark notification as read: ' . $e->getMessage(), 500);
}
?>
