<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    // Get token from header
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    if (empty($token)) {
        Response::error('Unauthorized', 401);
    }
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData) {
        Response::error('Invalid token', 401);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get all addresses for the user
    $sql = "SELECT * FROM address WHERE user_id = :user_id ORDER BY is_default DESC, address_id DESC";
    $stmt = $db->prepare($sql);
    $stmt->execute(['user_id' => $userData['user_id']]);
    
    $addresses = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success($addresses, 'Addresses retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get addresses error: " . $e->getMessage());
    Response::serverError('Failed to retrieve addresses');
}
?>
