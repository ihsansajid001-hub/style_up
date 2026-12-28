<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::error('Method not allowed', 405);
}

try {
    $user = (new Auth())->verifyToken(Auth::getAuthorizationHeader());
    
    if (!$user) {
        Response::unauthorized('Invalid or expired token');
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $params = ['notification_id' => $input['notification_id'] ?? 0];
    
    // Notifications for the admin have no user
    if ($user['type'] === 'admin') {
        $owner = 'user_id IS NULL';
    } else {
        $owner = 'user_id = :user_id';
        $params['user_id'] = $user['user_id'];
    }
    
    $stmt = Database::getInstance()->getConnection()->prepare("DELETE FROM notifications WHERE notification_id = :notification_id AND $owner");
    $stmt->execute($params);
    
    if ($stmt->rowCount() === 0) {
        Response::notFound('Notification not found');
    }
    
    Response::success(null, 'Notification deleted');
    
} catch (Exception $e) {
    error_log("Delete notification error: " . $e->getMessage());
    Response::serverError('Failed to delete notification');
}
