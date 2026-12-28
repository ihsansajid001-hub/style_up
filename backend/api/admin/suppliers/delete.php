<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify admin token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $adminData = $auth->verifyAdminToken($token);
    if (!$adminData) {
        Response::error('Unauthorized', 401);
    }
    
    $supplierId = $_GET['id'] ?? null;
    
    if (empty($supplierId)) {
        Response::error('Supplier ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Get user_id before soft deleting supplier
        $stmt = $db->prepare("SELECT user_id FROM supplier WHERE supplier_id = :supplier_id");
        $stmt->execute(['supplier_id' => $supplierId]);
        $supplier = $stmt->fetch();
        
        if (!$supplier) {
            throw new InvalidArgumentException('Supplier not found');
        }
        
        // Move to trash (soft delete)
        $stmt = $db->prepare("INSERT INTO trash (user_id, deleted_by, delete_date) VALUES (:user_id, :admin_id, NOW())");
        $stmt->execute([
            'user_id' => $supplier['user_id'],
            'admin_id' => $adminData['user_id']
        ]);
        
        // Mark supplier as rejected (soft delete)
        $stmt = $db->prepare("UPDATE supplier SET approval_status = 'REJECTED' WHERE supplier_id = :supplier_id");
        $stmt->execute(['supplier_id' => $supplierId]);
        
        // Mark user as inactive
        $stmt = $db->prepare("UPDATE users SET status = 'INACTIVE' WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $supplier['user_id']]);
        
        $db->commit();
        Response::success(['id' => $supplierId], 'Supplier moved to trash successfully');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Failed to delete supplier: " . $e->getMessage());
    Response::serverError('Failed to delete supplier');
}
?>
