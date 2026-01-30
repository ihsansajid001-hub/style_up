<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify admin token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    if (!$auth->verifyAdminToken($token)) {
        Response::error('Unauthorized', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['id'])) {
        Response::error('Supplier ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Update supplier table
    $updateFields = [];
    $params = ['supplier_id' => $data['id']];
    
    if (isset($data['name'])) {
        $updateFields[] = "business_name = :business_name";
        $params['business_name'] = $data['name'];
    }
    
    if (isset($data['phone'])) {
        $updateFields[] = "contact = :contact";
        $params['contact'] = $data['phone'];
    }
    
    if (isset($data['approvalStatus'])) {
        $updateFields[] = "approval_status = :approval_status";
        $params['approval_status'] = strtoupper($data['approvalStatus']);
    }
    
    if (isset($data['profilePicture'])) {
        $updateFields[] = "profile_picture = :profile_picture";
        $params['profile_picture'] = $data['profilePicture'];
    }
    
    if (!empty($updateFields)) {
        $query = "UPDATE supplier SET " . implode(', ', $updateFields) . " WHERE supplier_id = :supplier_id";
        $stmt = $db->prepare($query);
        $stmt->execute($params);
    }
    
    // Update user status if provided
    if (isset($data['status'])) {
        $stmt = $db->prepare("
            UPDATE users u
            INNER JOIN supplier s ON u.user_id = s.user_id
            SET u.status = :status
            WHERE s.supplier_id = :supplier_id
        ");
        $stmt->execute([
            'status' => strtoupper($data['status']),
            'supplier_id' => $data['id']
        ]);
    }
    
    Response::success(['id' => $data['id']], 'Supplier updated successfully');
    
} catch (Exception $e) {
    Response::error('Failed to update supplier: ' . $e->getMessage(), 500);
}
?>
