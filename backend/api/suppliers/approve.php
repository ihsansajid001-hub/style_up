<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

// Verify admin authentication
$auth = new Auth();
$adminData = $auth->verifyAdminToken($_SERVER['HTTP_AUTHORIZATION'] ?? '');

if (!$adminData) {
    Response::unauthorized('Admin authentication required');
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['supplier_id'])) {
        Response::error('Supplier ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    $db->beginTransaction();
    
    // Get supplier details
    $stmt = $db->prepare("SELECT s.*, u.email FROM supplier s 
                         JOIN users u ON s.user_id = u.user_id 
                         WHERE s.supplier_id = :supplier_id");
    $stmt->execute(['supplier_id' => $input['supplier_id']]);
    $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$supplier) {
        Response::error('Supplier not found', 404);
    }
    
    if ($supplier['approval_status'] !== 'PENDING') {
        Response::error('Supplier is not pending approval', 400);
    }
    
    // Update approval status
    $stmt = $db->prepare("UPDATE supplier SET approval_status = 'APPROVED', approved_at = NOW() 
                         WHERE supplier_id = :supplier_id");
    $stmt->execute(['supplier_id' => $input['supplier_id']]);
    
    // Create notification for supplier
    try {
        $message = "Congratulations! Your supplier account has been approved. You can now start adding products.";
        $stmt = $db->prepare("INSERT INTO notifications (notification_type, message, user_id, is_read, created_at) 
                             VALUES ('SUPPLIER_APPROVED', :message, :user_id, 0, NOW())");
        $stmt->execute([
            'message' => $message,
            'user_id' => $supplier['user_id']
        ]);
    } catch (Exception $e) {
        error_log("Failed to create approval notification: " . $e->getMessage());
    }
    
    $db->commit();
    
    Response::success([
        'supplier_id' => $input['supplier_id'],
        'business_name' => $supplier['business_name'],
        'approval_status' => 'APPROVED'
    ], 'Supplier approved successfully');
    
} catch (Exception $e) {
    if (isset($db)) {
        $db->rollBack();
    }
    error_log("Approve supplier error: " . $e->getMessage());
    Response::serverError('Failed to approve supplier');
}
?>
