<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // Get token from header or body
    $headers = getallheaders();
    $token = isset($headers['Authorization']) ? str_replace('Bearer ', '', $headers['Authorization']) : null;
    
    if (!$token) {
        $input = json_decode(file_get_contents('php://input'), true);
        $token = isset($input['token']) ? $input['token'] : null;
    }
    
    if (!$token) {
        Response::unauthorized('Token not provided');
    }
    
    $auth = new Auth();
    $payload = $auth->verifyToken($token);
    
    if ($payload && $payload['type'] === 'user') {
        $user = $auth->getUserById($payload['user_id']);
        if ($user) {
            Response::success([
                'user' => $user,
                'valid' => true
            ], 'Token is valid');
        } else {
            Response::unauthorized('User not found');
        }
    } else {
        Response::unauthorized('Invalid or expired token');
    }
    
} catch (Exception $e) {
    error_log("Verify token API error: " . $e->getMessage());
    Response::serverError('Token verification failed');
}
?>
