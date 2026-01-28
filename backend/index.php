<?php
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/includes/Response.class.php';

// API Router
$request = isset($_GET['request']) ? $_GET['request'] : '';
$method = $_SERVER['REQUEST_METHOD'];

// Welcome message for root endpoint
if (empty($request)) {
    Response::success([
        'name' => 'Style Up API',
        'version' => '1.0.0',
        'status' => 'running',
        'endpoints' => [
            'auth' => '/api/auth/*',
            'products' => '/api/products/*',
            'orders' => '/api/orders/*',
            'users' => '/api/users/*'
        ]
    ], 'Welcome to Style Up API');
}

// Route the request
$parts = explode('/', trim($request, '/'));

if (count($parts) >= 2) {
    $module = $parts[0];
    $action = $parts[1];
    
    $file = __DIR__ . "/api/$module/$action.php";
    
    if (file_exists($file)) {
        require_once $file;
    } else {
        Response::notFound('Endpoint not found');
    }
} else {
    Response::notFound('Invalid request');
}
?>
