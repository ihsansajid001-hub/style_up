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
    if (!$auth->verifyAdminToken($token)) {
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
        // Get user_id before deleting supplier
        $stmt = $db->prepare("SELECT user_id FROM supplier WHERE supplier_id = :supplier_id");
        $stmt->execute(['supplier_id' => $supplierId]);
        $supplier = $stmt->fetch();
        
        if (!$supplier) {
            throw new Exception('Supplier not found');
        }
        
        // Delete supplier (this will cascade to products due to foreign key)
        $stmt = $db->prepare("DELETE FROM supplier WHERE supplier_id = :supplier_id");
        $stmt->execute(['supplier_id' => $supplierId]);
        
        // Delete user account
        $stmt = $db->prepare("DELETE FROM users WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $supplier['user_id']]);
        
        $db->commit();
        Response::success(['id' => $supplierId], 'Supplier deleted successfully');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (Exception $e) {
    Response::error('Failed to delete supplier: ' . $e->getMessage(), 500);
}
?>
