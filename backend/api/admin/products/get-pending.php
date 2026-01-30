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
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData || $userData['role'] !== 'ADMIN') {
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
            p.stock_quantity as stock,
            p.description,
            p.status,
            p.approval_status,
            p.created_at,
            c.category_name as category,
            s.business_name as supplier_name,
            u.email as supplier_email,
            u.first_name as supplier_first_name,
            u.last_name as supplier_last_name
        FROM products p
        LEFT JOIN category c ON p.category_id = c.category_id
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        LEFT JOIN users u ON s.user_id = u.user_id
        WHERE p.approval_status = 'PENDING'
        ORDER BY p.created_at DESC
    ";
    
    $stmt = $db->query($query);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success($products, 'Pending products retrieved successfully');
    
} catch (Exception $e) {
    Response::error('Failed to retrieve pending products: ' . $e->getMessage(), 500);
}
?>
