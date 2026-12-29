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
    'documentation' => 'See docs/PROJECT.md',
    'timestamp' => time()
], JSON_PRETTY_PRINT);
?>
