<?php
/**
 * Auto-cleanup pending suppliers after 3 days
 * This should be run as a cron job daily
 */

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

// This deletes accounts: only the command line (cron) or an admin may run it
if (PHP_SAPI !== 'cli' && !(new Auth())->verifyAdmin()) {
    Response::unauthorized('Admin authentication required');
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Find suppliers pending for more than 3 days
    $sql = "SELECT s.supplier_id, s.business_name, s.user_id, u.email, u.created_at
            FROM supplier s
            JOIN users u ON s.user_id = u.user_id
            WHERE s.approval_status = 'PENDING'
            AND u.created_at < DATE_SUB(NOW(), INTERVAL 3 DAY)";
    
    $stmt = $db->prepare($sql);
    $stmt->execute();
    $pendingSuppliers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($pendingSuppliers)) {
        Response::success([
            'deleted_count' => 0,
            'message' => 'No pending suppliers to cleanup'
        ], 'Cleanup completed');
    }
    
    $deletedCount = 0;
    $deletedSuppliers = [];
    
    foreach ($pendingSuppliers as $supplier) {
        try {
            $db->beginTransaction();
            
            // Delete from supplier table
            $stmt = $db->prepare("DELETE FROM supplier WHERE supplier_id = :supplier_id");
            $stmt->execute(['supplier_id' => $supplier['supplier_id']]);
            
            // Delete from users table
            $stmt = $db->prepare("DELETE FROM users WHERE user_id = :user_id");
            $stmt->execute(['user_id' => $supplier['user_id']]);
            
            $db->commit();
            
            $deletedCount++;
            $deletedSuppliers[] = [
                'business_name' => $supplier['business_name'],
                'email' => $supplier['email'],
                'registered_at' => $supplier['created_at']
            ];
            
            // Log the cleanup
            error_log("Auto-deleted pending supplier: {$supplier['business_name']} ({$supplier['email']}) - Pending since {$supplier['created_at']}");
            
        } catch (Exception $e) {
            $db->rollBack();
            error_log("Failed to delete supplier {$supplier['supplier_id']}: " . $e->getMessage());
        }
    }
    
    // Create notification for admin
    try {
        if ($deletedCount > 0) {
            $message = "Auto-cleanup: $deletedCount pending supplier(s) removed after 3 days";
            $stmt = $db->prepare("INSERT INTO notifications (notification_type, message, is_read, created_at) 
                                 VALUES ('SYSTEM_CLEANUP', :message, 0, NOW())");
            $stmt->execute(['message' => $message]);
        }
    } catch (Exception $e) {
        error_log("Failed to create cleanup notification: " . $e->getMessage());
    }
    
    Response::success([
        'deleted_count' => $deletedCount,
        'deleted_suppliers' => $deletedSuppliers
    ], "Cleanup completed: $deletedCount supplier(s) removed");
    
} catch (Exception $e) {
    error_log("Cleanup error: " . $e->getMessage());
    Response::serverError('Cleanup failed');
}
?>
