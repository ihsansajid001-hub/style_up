<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['email']) || empty($data['password'])) {
        Response::error('Email and password are required', 400);
    }
    
    $auth = new Auth();
    $result = $auth->login($data['email'], $data['password']);
    
    if ($result['success']) {
        Response::success([
            'user' => $result['user'],
            'token' => $result['token']
        ], 'Login successful');
    } else {
        Response::error($result['message'], 401);
    }
    
} catch (Exception $e) {
    error_log("Login failed: " . $e->getMessage());
    Response::serverError('Login failed');
}
?>
