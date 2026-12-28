<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $adminData = $auth->verifyAdmin();
    
    if (!$adminData) {
        Response::unauthorized('Admin authentication required');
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
    
    $stmt = $db->prepare("SELECT password FROM admin WHERE admin_id = :admin_id");
    $stmt->execute(['admin_id' => $adminData['admin_id']]);
    
    if (!password_verify($current, (string)$stmt->fetchColumn())) {
        Response::error('Current password is incorrect', 400);
    }
    
    $stmt = $db->prepare("UPDATE admin SET password = :password WHERE admin_id = :admin_id");
    $stmt->execute([
        'password' => password_hash($new, PASSWORD_DEFAULT),
        'admin_id' => $adminData['admin_id']
    ]);
    
    Response::success(null, 'Password updated successfully');
    
} catch (Exception $e) {
    error_log("Update admin password error: " . $e->getMessage());
    Response::serverError('Failed to update password');
}
