<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

try {
    $database = Database::getInstance();
    $db = $database->getConnection();
    
    $product_id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    
    if (!$product_id) {
        Response::error('Product ID is required', 400);
    }
    
    // Get product details
    $sql = "SELECT 
                p.*,
                c.category_name,
                s.business_name as supplier_name,
                s.supplier_id,
                (SELECT AVG(rating) FROM product_review WHERE product_id = p.product_id) as avg_rating,
                (SELECT COUNT(*) FROM product_review WHERE product_id = p.product_id) as review_count
            FROM products p
            LEFT JOIN category c ON p.category_id = c.category_id
            LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
            WHERE p.product_id = :product_id AND p.status = 'ACTIVE' AND p.approval_status = 'APPROVED'";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':product_id', $product_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$product) {
        Response::error('Product not found', 404);
    }
    
    // Get product images
    $sql = "SELECT image_id, image_url, is_primary, display_order 
            FROM product_images 
            WHERE product_id = :product_id 
            ORDER BY is_primary DESC, display_order ASC";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':product_id', $product_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $product['images'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $product['avg_rating'] = $product['avg_rating'] ? round(floatval($product['avg_rating']), 2) : 0;
    $product['review_count'] = intval($product['review_count'] ?? 0);
    
    Response::success($product, 'Product retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve product: " . $e->getMessage());
    Response::serverError('Failed to retrieve product');
}
?>
