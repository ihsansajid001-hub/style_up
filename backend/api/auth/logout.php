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
    // The browser forgets the token, here the logout is only added to the activity log
    $auth = new Auth();
    $logger = new ActivityLogger();
    
    if ($admin = $auth->verifyAdmin()) {
        $logger->logAdminActivity($admin['admin_id'], 'ADMIN_LOGOUT', 'admin logged out');
    } elseif ($user = $auth->validateToken()) {
        $logger->logLogout($user['user_id'], strtolower($user['role']), $user['email']);
    }
    
    Response::success([], 'Logout successful');
    
} catch (Exception $e) {
    error_log("Logout API error: " . $e->getMessage());
    Response::serverError('Logout failed');
}
