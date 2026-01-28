<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/Validator.class.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate input
    $validator = new Validator();
    $isValid = $validator->validate($input, [
        'email' => 'required|email',
        'password' => 'required|min:6'
    ]);
    
    if (!$isValid) {
        Response::error('Validation failed', 400, $validator->getErrors());
    }
    
    // Attempt login
    $auth = new Auth();
    $result = $auth->login($input['email'], $input['password']);
    
    if ($result['success']) {
        Response::success([
            'user' => $result['user'],
            'token' => $result['token']
        ], 'Login successful');
    } else {
        Response::error($result['message'], 401);
    }
    
} catch (Exception $e) {
    error_log("Login API error: " . $e->getMessage());
    Response::serverError('Login failed');
}
?>
