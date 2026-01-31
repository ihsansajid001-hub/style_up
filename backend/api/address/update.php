<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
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
    
    if (empty($data['address_id'])) {
        Response::error('Address ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Verify address belongs to user
    $stmt = $db->prepare("SELECT address_id FROM address WHERE address_id = :address_id AND user_id = :user_id");
    $stmt->execute([
        'address_id' => $data['address_id'],
        'user_id' => $userData['user_id']
    ]);
    
    if (!$stmt->fetch()) {
        Response::error('Address not found', 404);
    }
    
    $db->beginTransaction();
    
    // If setting as default, unset other defaults
    if (!empty($data['is_default'])) {
        $stmt = $db->prepare("UPDATE address SET is_default = 0 WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $userData['user_id']]);
    }
    
    // Build update query
    $updateFields = [];
    $params = ['address_id' => $data['address_id']];
    
    if (isset($data['address_line'])) {
        $updateFields[] = "address_line = :address_line";
        $params['address_line'] = $data['address_line'];
    }
    if (isset($data['city'])) {
        $updateFields[] = "city = :city";
        $params['city'] = $data['city'];
    }
    if (isset($data['state'])) {
        $updateFields[] = "state = :state";
        $params['state'] = $data['state'];
    }
    if (isset($data['postal_code'])) {
        $updateFields[] = "postal_code = :postal_code";
        $params['postal_code'] = $data['postal_code'];
    }
    if (isset($data['country'])) {
        $updateFields[] = "country = :country";
        $params['country'] = $data['country'];
    }
    if (isset($data['is_default'])) {
        $updateFields[] = "is_default = :is_default";
        $params['is_default'] = $data['is_default'] ? 1 : 0;
    }
    
    if (!empty($updateFields)) {
        $sql = "UPDATE address SET " . implode(', ', $updateFields) . " WHERE address_id = :address_id";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
    }
    
    $db->commit();
    
    Response::success([], 'Address updated successfully');
    
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Update address error: " . $e->getMessage());
    Response::serverError('Failed to update address');
}
?>
