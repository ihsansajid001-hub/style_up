<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    if (empty($data['address_line']) || empty($data['city']) || empty($data['state']) || 
        empty($data['postal_code']) || empty($data['country'])) {
        Response::error('All address fields are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    $db->beginTransaction();
    
    // If this is set as default, unset other defaults
    if (!empty($data['is_default'])) {
        $stmt = $db->prepare("UPDATE address SET is_default = 0 WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $userData['user_id']]);
    }
    
    // Insert new address
    $sql = "INSERT INTO address (address_line, city, state, postal_code, country, is_default, user_id) 
            VALUES (:address_line, :city, :state, :postal_code, :country, :is_default, :user_id)";
    
    $stmt = $db->prepare($sql);
    $stmt->execute([
        'address_line' => $data['address_line'],
        'city' => $data['city'],
        'state' => $data['state'],
        'postal_code' => $data['postal_code'],
        'country' => $data['country'],
        'is_default' => !empty($data['is_default']) ? 1 : 0,
        'user_id' => $userData['user_id']
    ]);
    
    $address_id = $db->lastInsertId();
    
    $db->commit();
    
    Response::success(['address_id' => $address_id], 'Address added successfully');
    
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Create address error: " . $e->getMessage());
    Response::serverError('Failed to create address');
}
?>
