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
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['email']) || empty($data['password'])) {
        Response::error('Email and password are required', 400);
    }
    
    $auth = new Auth();
    $result = $auth->adminLogin($data['email'], $data['password']);
    
    if ($result['success']) {
        Response::success([
            'admin' => $result['admin'],
            'token' => $result['token']
        ], 'Admin login successful');
    } else {
        Response::error($result['message'], 401);
    }
    
} catch (Exception $e) {
    error_log("Admin login failed: " . $e->getMessage());
    Response::serverError('Admin login failed');
}
?>
