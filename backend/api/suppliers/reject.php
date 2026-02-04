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
    
    $reason = $input['reason'] ?? 'Your supplier application was not approved';
    
    // Delete supplier and user account
    $stmt = $db->prepare("DELETE FROM supplier WHERE supplier_id = :supplier_id");
    $stmt->execute(['supplier_id' => $input['supplier_id']]);
    
    $stmt = $db->prepare("DELETE FROM users WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $supplier['user_id']]);
    
    $db->commit();
    
    // Log the rejection
    error_log("Supplier rejected and deleted: {$supplier['business_name']} ({$supplier['email']}) - Reason: $reason");
    
    Response::success([
        'supplier_id' => $input['supplier_id'],
        'business_name' => $supplier['business_name'],
        'action' => 'rejected_and_deleted'
    ], 'Supplier rejected and account removed');
    
} catch (Exception $e) {
    if (isset($db)) {
        $db->rollBack();
    }
    error_log("Reject supplier error: " . $e->getMessage());
    Response::serverError('Failed to reject supplier');
}
?>
