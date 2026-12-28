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
    
    // Send notification if supplier was approved
    if (isset($data['approvalStatus']) && strtoupper($data['approvalStatus']) === 'APPROVED') {
        // Get supplier's user_id and business name
        $stmt = $db->prepare("
            SELECT s.user_id, s.business_name 
            FROM supplier s 
            WHERE s.supplier_id = :supplier_id
        ");
        $stmt->execute(['supplier_id' => $data['id']]);
        $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($supplier) {
            // Create notification for supplier
            try {
                $stmt = $db->prepare("
                    INSERT INTO notifications (user_id, notification_type, title, message, is_read, created_at)
                    VALUES (:user_id, 'SUPPLIER_APPROVED', 'Supplier Account Approved', :message, 0, NOW())
                ");
                $message = 'Congratulations! You have been accepted as an official supplier of StyleUp. You can now add products and manage orders.';
                $stmt->execute([
                    'user_id' => $supplier['user_id'],
                    'message' => $message
                ]);
                error_log("✅ Notification created for supplier user_id: " . $supplier['user_id']);
            } catch (Exception $e) {
                error_log("❌ Failed to create supplier approval notification: " . $e->getMessage());
            }
        }
    }
    
    Response::success(['id' => $data['id']], 'Supplier updated successfully');
    
} catch (Exception $e) {
    error_log("Failed to update supplier: " . $e->getMessage());
    Response::serverError('Failed to update supplier');
}
?>
