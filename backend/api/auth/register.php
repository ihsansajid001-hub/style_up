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
        'password' => 'required|min:6',
        'first_name' => 'required|min:2',
        'last_name' => 'required|min:2'
    ]);
    
    if (!$isValid) {
        Response::error('Validation failed', 400, $validator->getErrors());
    }
    
    // Attempt registration
    $auth = new Auth();
    $result = $auth->register($input);
    
    if ($result['success']) {
        // Auto-login after registration
        $loginResult = $auth->login($input['email'], $input['password']);
        
        if ($loginResult['success']) {
            Response::success([
                'user' => $loginResult['user'],
                'token' => $loginResult['token']
            ], 'Registration successful');
        } else {
            Response::success([], 'Registration successful. Please login.');
        }
    } else {
        Response::error($result['message'], 400);
    }
    
} catch (Exception $e) {
    error_log("Register API error: " . $e->getMessage());
    Response::serverError('Registration failed');
}
?>
