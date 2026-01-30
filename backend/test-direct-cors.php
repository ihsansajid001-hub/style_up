<?php
// Direct CORS test - bypassing all includes
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

// Handle OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    echo json_encode(['message' => 'OPTIONS handled']);
    exit(0);
}

// Check if mod_headers is loaded
$modules = apache_get_modules();
$hasHeaders = in_array('mod_headers', $modules);
$hasRewrite = in_array('mod_rewrite', $modules);

echo json_encode([
    'success' => true,
    'message' => 'CORS test successful',
    'method' => $_SERVER['REQUEST_METHOD'],
    'modules' => [
        'mod_headers' => $hasHeaders ? 'ENABLED' : 'DISABLED',
        'mod_rewrite' => $hasRewrite ? 'ENABLED' : 'DISABLED'
    ],
    'headers_sent' => headers_list(),
    'request_headers' => getallheaders()
]);
?>
