<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/ActivityLogger.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $userData = $auth->validateToken();
    
    if (!$userData) {
        Response::unauthorized('Invalid or expired token');
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $db = Database::getInstance()->getConnection();
    
    $current = $input['current_password'] ?? '';
    $new = $input['new_password'] ?? '';
    
    if ($current === '' || $new === '') {
        Response::error('Current and new password are required', 400);
    }
    
    if (strlen($new) < 8) {
        Response::error('New password must be at least 8 characters', 400);
    }
    
    $stmt = $db->prepare("SELECT password FROM users WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['user_id']]);
    
    if (!password_verify($current, (string)$stmt->fetchColumn())) {
        Response::error('Current password is incorrect', 400);
    }
    
    $stmt = $db->prepare("UPDATE users SET password = :password WHERE user_id = :user_id");
    $stmt->execute([
        'password' => password_hash($new, PASSWORD_DEFAULT),
        'user_id' => $userData['user_id']
    ]);
    
    (new ActivityLogger())->logUserActivity($userData['user_id'], 'PASSWORD_CHANGED', 'Password changed');
    
    Response::success(null, 'Password updated successfully');
    
} catch (Exception $e) {
    error_log("Update password error: " . $e->getMessage());
    Response::serverError('Failed to update password');
}
