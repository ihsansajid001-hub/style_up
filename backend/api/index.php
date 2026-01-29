<?php
header('Content-Type: application/json');
http_response_code(200);

echo json_encode([
    'success' => true,
    'message' => 'Style Up API is running',
    'version' => '1.0.0',
    'endpoints' => [
        'auth' => '/api/auth/',
        'products' => '/api/products/',
        'admin' => '/api/admin/',
        'categories' => '/api/categories/',
    ],
    'documentation' => 'See BACKEND_SETUP.md for API documentation',
    'timestamp' => time()
], JSON_PRETTY_PRINT);
?>
