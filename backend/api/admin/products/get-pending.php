<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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
    
    $db = Database::getInstance()->getConnection();
    
    // Get pending products with supplier information
    $query = "
        SELECT 
            p.product_id as id,
            p.product_name as name,
            p.price,
            p.original_price,
            p.discount_percentage,
            p.stock_quantity as quantity,
            p.description,
            p.status,
            p.approval_status,
            p.created_at,
            c.category_name,
            s.business_name as supplier_name,
            s.supplier_id,
            pi.image_url as main_image
        FROM products p
        LEFT JOIN category c ON p.category_id = c.category_id
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = 1
        WHERE p.approval_status = 'PENDING'
        ORDER BY p.created_at DESC
    ";
    
    $stmt = $db->query($query);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success($products, 'Pending products retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve pending products: " . $e->getMessage());
    Response::serverError('Failed to retrieve pending products');
}
?>
