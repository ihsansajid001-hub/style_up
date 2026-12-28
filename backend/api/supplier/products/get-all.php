<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify supplier token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData) {
        Response::error('Unauthorized - Invalid token', 401);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get user role from database
    $stmt = $db->prepare("SELECT role FROM users WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['user_id']]);
    $user = $stmt->fetch();
    
    if (!$user || $user['role'] !== 'SUPPLIER') {
        Response::error('Unauthorized - Supplier access required', 401);
    }
    
    // Get supplier ID
    $stmt = $db->prepare("SELECT supplier_id FROM supplier WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['user_id']]);
    $supplier = $stmt->fetch();
    
    if (!$supplier) {
        Response::error('Supplier not found', 404);
    }
    
    // Get all products for this supplier with approval status
    $query = "
        SELECT 
            p.product_id as id,
            p.product_name as name,
            CAST(p.price AS DECIMAL(10,2)) as price,
            CAST(p.original_price AS DECIMAL(10,2)) as original_price,
            CAST(p.discount_percentage AS DECIMAL(5,2)) as discount_percentage,
            p.stock_quantity as stock,
            p.description,
            p.status,
            p.approval_status,
            p.sales_count as sales,
            p.created_at,
            p.category_id,
            p.color,
            p.size,
            c.category_name as category,
            pi.image_url as image
        FROM products p
        LEFT JOIN category c ON p.category_id = c.category_id
        LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = 1
        WHERE p.supplier_id = :supplier_id
          AND NOT EXISTS (SELECT 1 FROM trash t WHERE t.product_id = p.product_id AND t.restore_date IS NULL)
        ORDER BY p.created_at DESC
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['supplier_id' => $supplier['supplier_id']]);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Convert numeric strings to actual numbers
    $imageStmt = $db->prepare("SELECT image_url FROM product_images WHERE product_id = :product_id ORDER BY is_primary DESC, display_order");
    
    foreach ($products as &$product) {
        $imageStmt->execute(['product_id' => $product['id']]);
        $product['images'] = $imageStmt->fetchAll(PDO::FETCH_COLUMN);
        $product['id'] = (int)$product['id'];
        $product['price'] = (float)$product['price'];
        $product['original_price'] = $product['original_price'] ? (float)$product['original_price'] : null;
        $product['discount_percentage'] = $product['discount_percentage'] ? (float)$product['discount_percentage'] : null;
        $product['stock'] = (int)$product['stock'];
        $product['sales'] = (int)$product['sales'];
    }
    
    Response::success($products, 'Products retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve products: " . $e->getMessage());
    Response::serverError('Failed to retrieve products');
}
?>
