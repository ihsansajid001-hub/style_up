<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/Response.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

$auth = new Auth();
$payload = $auth->verifyToken(Auth::getAuthorizationHeader());

if (!$payload || $payload['type'] !== 'user') {
    Response::unauthorized('Invalid or expired token');
}

$userId = $payload['user_id'];

try {
    $db = Database::getInstance()->getConnection();
    
    // Get user data
    $stmt = $db->prepare("SELECT user_id, email, role, status FROM users WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$user) {
        Response::error('User not found', 404);
    }
    
    // If supplier, get approval status
    if ($user['role'] === 'SUPPLIER') {
        $stmt = $db->prepare("SELECT supplier_id, business_name, approval_status FROM supplier WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $userId]);
        $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($supplier) {
            $user['supplierId'] = $supplier['supplier_id'];
            $user['businessName'] = $supplier['business_name'];
            $user['approvalStatus'] = $supplier['approval_status'];
        }
    }
    
    Response::success($user, 'User data retrieved');
    
} catch (Exception $e) {
    error_log("Get user error: " . $e->getMessage());
    Response::serverError('Failed to get user data');
}
?>
