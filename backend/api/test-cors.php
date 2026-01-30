<?php
require_once __DIR__ . '/../config/cors.php';

echo json_encode([
    'success' => true,
    'message' => 'CORS is working!',
    'timestamp' => date('Y-m-d H:i:s'),
    'headers_sent' => headers_list()
]);
?>
