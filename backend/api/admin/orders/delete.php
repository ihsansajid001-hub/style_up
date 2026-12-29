<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';
require_once __DIR__ . '/../../../includes/OrderStatus.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::error('Method not allowed', 405);
}

try {
    $token = Auth::getAuthorizationHeader();
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $adminData = $auth->verifyAdminToken($token);
    if (!$adminData) {
        Response::error('Unauthorized', 401);
    }
    
    $orderId = $_GET['id'] ?? null;
    
    if (empty($orderId)) {
        Response::error('Order ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Move to trash (soft delete)
        $stmt = $db->prepare("INSERT INTO trash (order_id, deleted_by, delete_date) VALUES (:order_id, :admin_id, NOW())");
        $stmt->execute([
            'order_id' => $orderId,
            'admin_id' => $adminData['user_id']
        ]);
        
        // Mark order as cancelled (soft delete)
        if (!OrderStatus::isFinal($db, $orderId)) {
            OrderStatus::change($db, $orderId, 'CANCELLED');
        }
        
        $db->commit();
        Response::success(['id' => $orderId], 'Order moved to trash successfully');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (InvalidArgumentException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Failed to delete order: " . $e->getMessage());
    Response::serverError('Failed to delete order');
}
?>
