<?php
// Test endpoint to diagnose order creation issues
header('Content-Type: application/json; charset=UTF-8');

$diagnostics = [
    'step' => 'start',
    'errors' => [],
    'warnings' => []
];

try {
    $diagnostics['step'] = 'loading_cors';
    require_once __DIR__ . '/../../config/cors.php';
    
    $diagnostics['step'] = 'loading_database';
    require_once __DIR__ . '/../../config/database.php';
    
    $diagnostics['step'] = 'loading_response';
    require_once __DIR__ . '/../../includes/Response.class.php';
    
    $diagnostics['step'] = 'loading_auth';
    require_once __DIR__ . '/../../includes/Auth.class.php';
    
    $diagnostics['step'] = 'checking_database_connection';
    $db = Database::getInstance()->getConnection();
    $diagnostics['database_connected'] = ($db !== null);
    
    $diagnostics['step'] = 'checking_request_method';
    $diagnostics['request_method'] = $_SERVER['REQUEST_METHOD'];
    
    $diagnostics['step'] = 'checking_headers';
    $headers = getallheaders();
    $diagnostics['has_authorization'] = isset($headers['Authorization']);
    $diagnostics['content_type'] = isset($headers['Content-Type']) ? $headers['Content-Type'] : 'not set';
    
    $diagnostics['step'] = 'reading_input';
    $input = file_get_contents('php://input');
    $diagnostics['input_length'] = strlen($input);
    $diagnostics['input_preview'] = substr($input, 0, 100);
    
    if ($input) {
        $diagnostics['step'] = 'parsing_json';
        $data = json_decode($input, true);
        $diagnostics['json_valid'] = (json_last_error() === JSON_ERROR_NONE);
        if ($diagnostics['json_valid']) {
            $diagnostics['has_items'] = isset($data['items']);
            $diagnostics['has_address'] = isset($data['address']) || isset($data['address_id']);
        } else {
            $diagnostics['json_error'] = json_last_error_msg();
        }
    }
    
    $diagnostics['step'] = 'complete';
    $diagnostics['success'] = true;
    
} catch (Exception $e) {
    $diagnostics['success'] = false;
    $diagnostics['error'] = $e->getMessage();
    $diagnostics['error_file'] = $e->getFile();
    $diagnostics['error_line'] = $e->getLine();
}

echo json_encode($diagnostics, JSON_PRETTY_PRINT);
?>
