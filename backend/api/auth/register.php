<?php
// Suppress all PHP errors from being displayed (log them instead)
error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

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
    $rawInput = file_get_contents('php://input');
    error_log("Registration raw input: " . $rawInput);
    
    $input = json_decode($rawInput, true);
    error_log("Registration parsed input: " . print_r($input, true));
    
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
        // Get the registered user data
        $user = $auth->getUserById($result['user_id']);
        
        if ($user) {
            // Generate token for the user
            $token = $auth->generateToken($result['user_id']);
            
            // Return user data and token
            Response::success([
                'user' => $user,
                'token' => $token
            ], 'Registration successful');
        } else {
            Response::error('Registration successful but failed to retrieve user data', 500);
        }
    } else {
        Response::error($result['message'], 400);
    }
    
} catch (Exception $e) {
    error_log("Register API error: " . $e->getMessage());
    Response::serverError('Registration failed');
}
?>
