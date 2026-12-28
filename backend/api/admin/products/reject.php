<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify admin token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    if (empty($token)) {
        Response::error('No authorization token provided', 401);
    }
    
    $auth = new Auth();
    $tokenData = $auth->verifyToken($token);
    
    if (!$tokenData || $tokenData['type'] !== 'admin') {
        Response::error('Unauthorized - Admin access required', 401);
    }
    
    // Get input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (empty($input['product_id'])) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get product and supplier info
    $stmt = $db->prepare("
        SELECT p.product_id, p.product_name, s.user_id as supplier_user_id
        FROM products p
        JOIN supplier s ON p.supplier_id = s.supplier_id
        WHERE p.product_id = :product_id
    ");
    $stmt->execute(['product_id' => $input['product_id']]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$product) {
        Response::error('Product not found', 404);
    }
    
    // Update product approval status
    $stmt = $db->prepare("
        UPDATE products 
        SET approval_status = 'REJECTED', status = 'INACTIVE'
        WHERE product_id = :product_id
    ");
    $stmt->execute(['product_id' => $input['product_id']]);
    
    // Create notification for supplier
    $reason = $input['reason'] ?? 'Your product did not meet our quality standards.';
    $stmt = $db->prepare("
        INSERT INTO notifications (user_id, notification_type, title, message, is_read, created_at)
        VALUES (:user_id, 'PRODUCT_REJECTED', 'Product Rejected', :message, 0, NOW())
    ");
    $message = 'Your product "' . $product['product_name'] . '" has been rejected. Reason: ' . $reason;
    $stmt->execute([
        'user_id' => $product['supplier_user_id'],
        'message' => $message
    ]);
    
    Response::success([
        'product_id' => $input['product_id'],
        'approval_status' => 'REJECTED'
    ], 'Product rejected successfully');
    
} catch (Exception $e) {
    error_log("Failed to reject product: " . $e->getMessage());
    Response::serverError('Failed to reject product');
}
?>
