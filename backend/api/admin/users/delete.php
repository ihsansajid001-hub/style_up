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
    
    $userId = $_GET['id'] ?? null;
    
    if (empty($userId)) {
        Response::error('User ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Delete related records first (cascade)
        // Delete customer records
        $db->prepare("DELETE FROM customer WHERE user_id = :user_id")->execute(['user_id' => $userId]);
        
        // Delete supplier records
        $db->prepare("DELETE FROM supplier WHERE user_id = :user_id")->execute(['user_id' => $userId]);
        
        // Delete user
        $stmt = $db->prepare("DELETE FROM users WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $userId]);
        
        if ($stmt->rowCount() === 0) {
            throw new Exception('User not found');
        }
        
        $db->commit();
        Response::success(['id' => $userId], 'User deleted successfully');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (Exception $e) {
    Response::error('Failed to delete user: ' . $e->getMessage(), 500);
}
?>
