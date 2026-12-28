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
    
    $userId = $_GET['id'] ?? null;
    
    if (empty($userId)) {
        Response::error('User ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Move to trash (soft delete)
        $stmt = $db->prepare("INSERT INTO trash (user_id, deleted_by, delete_date) VALUES (:user_id, :admin_id, NOW())");
        $stmt->execute([
            'user_id' => $userId,
            'admin_id' => $adminData['user_id']
        ]);
        
        // Mark user as inactive (soft delete)
        $stmt = $db->prepare("UPDATE users SET status = 'INACTIVE' WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $userId]);
        
        if ($stmt->rowCount() === 0) {
            throw new InvalidArgumentException('User not found');
        }
        
        $db->commit();
        Response::success(['id' => $userId], 'User moved to trash successfully');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Failed to delete user: " . $e->getMessage());
    Response::serverError('Failed to delete user');
}
?>
