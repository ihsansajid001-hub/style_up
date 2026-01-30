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
    
    // Get only approved products (products that appear on frontend)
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
            p.created_at,
            c.category_name,
            s.business_name as supplier_name,
            (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as primary_image
        FROM products p
        LEFT JOIN category c ON p.category_id = c.category_id
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        WHERE p.approval_status = 'approved'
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
            'supplier' => $product['supplier_name'],
            'image' => $product['primary_image'],
            'color' => $product['color'],
            'size' => $product['size'],
            'createdAt' => $product['created_at']
        ];
    }, $products);
    
    Response::success($formattedProducts, 'Products retrieved successfully');
    
} catch (Exception $e) {
    Response::error('Failed to retrieve products: ' . $e->getMessage(), 500);
}
?>
