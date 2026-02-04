<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

// Verify admin authentication
$auth = new Auth();
$adminData = $auth->verifyAdminToken($_SERVER['HTTP_AUTHORIZATION'] ?? '');

if (!$adminData) {
    Response::unauthorized('Admin authentication required');
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Get all pending suppliers with time remaining
    $sql = "SELECT 
                s.supplier_id,
                s.business_name,
                s.contact,
                s.approval_status,
                u.user_id,
                u.email,
                u.created_at,
                DATEDIFF(DATE_ADD(u.created_at, INTERVAL 3 DAY), NOW()) as days_remaining,
                TIMESTAMPDIFF(HOUR, u.created_at, NOW()) as hours_since_registration
            FROM supplier s
            JOIN users u ON s.user_id = u.user_id
            WHERE s.approval_status = 'PENDING'
            ORDER BY u.created_at DESC";
    
    $stmt = $db->prepare($sql);
    $stmt->execute();
    $pendingSuppliers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format the response
    $formatted = array_map(function($supplier) {
        return [
            'supplier_id' => $supplier['supplier_id'],
            'user_id' => $supplier['user_id'],
            'business_name' => $supplier['business_name'],
            'email' => $supplier['email'],
            'contact' => $supplier['contact'],
            'approval_status' => $supplier['approval_status'],
            'registered_at' => $supplier['created_at'],
            'days_remaining' => max(0, (int)$supplier['days_remaining']),
            'hours_since_registration' => (int)$supplier['hours_since_registration'],
            'will_expire_soon' => (int)$supplier['days_remaining'] <= 1
        ];
    }, $pendingSuppliers);
    
    Response::success($formatted, 'Pending suppliers retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get pending suppliers error: " . $e->getMessage());
    Response::serverError('Failed to retrieve pending suppliers');
}
?>
