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
    if (!$auth->verifyAdminToken($token)) {
        Response::error('Unauthorized', 401);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get all products (exclude deleted/inactive ones)
    $query = "
        SELECT 
            p.product_id,
            p.product_name,
            p.price,
            p.stock_quantity,
            p.description,
            p.status,
            p.approval_status,
            p.sales_count,
            p.color,
            p.size,
            p.category_id,
            p.created_at,
            c.category_name,
            s.business_name as supplier_name,
            pi.image_url as primary_image
        FROM products p
        LEFT JOIN category c ON p.category_id = c.category_id
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = 1
        ORDER BY p.created_at DESC
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format the response
    $formattedProducts = array_map(function($product) {
        return [
            'id' => $product['product_id'],
            'name' => $product['product_name'],
            'price' => (float)$product['price'],
            'stock' => (int)$product['stock_quantity'],
            'description' => $product['description'],
            'status' => strtolower($product['status']),
            'approvalStatus' => strtolower($product['approval_status']),
            'sales' => (int)$product['sales_count'],
            'category' => $product['category_name'],
            'category_id' => $product['category_id'],
            'supplier' => $product['supplier_name'],
            'image' => $product['primary_image'],
            'color' => $product['color'],
            'size' => $product['size'],
            'createdAt' => $product['created_at']
        ];
    }, $products);
    
    Response::success($formattedProducts, 'Products retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve products: " . $e->getMessage());
    Response::serverError('Failed to retrieve products');
}
?>
