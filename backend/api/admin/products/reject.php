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
    
    if (!$tokenData) {
        Response::error('Invalid or expired token', 401);
    }
    
    // Check if it's an admin token
    if (!isset($tokenData['type']) || $tokenData['type'] !== 'admin') {
        Response::error('Unauthorized - Admin access required', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['product_id'])) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get product and supplier information
    $stmt = $db->prepare("
        SELECT p.*, s.user_id as supplier_user_id, p.name as product_name
        FROM products p
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE p.id = :product_id
    ");
    $stmt->execute(['product_id' => $data['product_id']]);
    $product = $stmt->fetch();
    
    if (!$product) {
        Response::error('Product not found', 404);
    }
    
    // Update product status to REJECTED
    $stmt = $db->prepare("
        UPDATE products 
        SET approval_status = 'REJECTED',
            is_active = FALSE,
            updated_at = NOW()
        WHERE id = :product_id
    ");
    $stmt->execute(['product_id' => $data['product_id']]);
    
    // Create notification for supplier
    if ($product['supplier_user_id']) {
        $reason = $data['reason'] ?? 'Please review and resubmit.';
        $stmt = $db->prepare("
            INSERT INTO notifications (user_id, type, title, message, created_at)
            VALUES (:user_id, 'PRODUCT_REJECTED', 'Product Rejected', :message, NOW())
        ");
        $stmt->execute([
            'user_id' => $product['supplier_user_id'],
            'message' => 'Your product "' . $product['product_name'] . '" has been rejected. Reason: ' . $reason
        ]);
    }
    
    Response::success([
        'product_id' => $data['product_id'],
        'status' => 'REJECTED'
    ], 'Product rejected successfully');
    
} catch (Exception $e) {
    Response::error('Failed to reject product: ' . $e->getMessage(), 500);
}
?>
