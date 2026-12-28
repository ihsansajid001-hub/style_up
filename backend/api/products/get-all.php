<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

try {
    $database = Database::getInstance();
    $db = $database->getConnection();
    
    // Get query parameters. This list is public, so it only ever shows live
    // products; admins and suppliers have their own endpoints.
    $category_id = isset($_GET['category_id']) ? intval($_GET['category_id']) : null;
    $supplier_id = isset($_GET['supplier_id']) ? intval($_GET['supplier_id']) : null;
    $status = 'ACTIVE';
    $approval_status = 'APPROVED';
    $search = isset($_GET['search']) ? $_GET['search'] : '';
    $limit = isset($_GET['limit']) ? max(1, min(100, intval($_GET['limit']))) : 50;
    $offset = isset($_GET['offset']) ? max(0, intval($_GET['offset'])) : 0;
    
    // Build query
    $sql = "SELECT 
                p.*,
                c.category_name,
                s.business_name as supplier_name,
                (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as main_image,
                (SELECT AVG(rating) FROM product_review WHERE product_id = p.product_id) as avg_rating,
                (SELECT COUNT(*) FROM product_review WHERE product_id = p.product_id) as review_count
            FROM products p
            LEFT JOIN category c ON p.category_id = c.category_id
            LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
            WHERE 1=1";
    
    $params = [];
    
    if ($category_id) {
        $sql .= " AND p.category_id = :category_id";
        $params[':category_id'] = $category_id;
    }
    
    if ($supplier_id) {
        $sql .= " AND p.supplier_id = :supplier_id";
        $params[':supplier_id'] = $supplier_id;
    }
    
    if ($status) {
        $sql .= " AND p.status = :status";
        $params[':status'] = $status;
    }
    
    if ($approval_status) {
        $sql .= " AND p.approval_status = :approval_status";
        $params[':approval_status'] = $approval_status;
    }
    
    if ($search) {
        $sql .= " AND (p.product_name LIKE :search_name OR p.description LIKE :search_desc)";
        $params[':search_name'] = "%$search%";
        $params[':search_desc'] = "%$search%";
    }
    
    $sql .= " ORDER BY p.created_at DESC LIMIT :limit OFFSET :offset";
    
    $stmt = $db->prepare($sql);
    
    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value);
    }
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    
    $stmt->execute();
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get images for each product
    foreach ($products as &$product) {
        $imgSql = "SELECT image_url FROM product_images WHERE product_id = :product_id ORDER BY is_primary DESC, display_order ASC";
        $imgStmt = $db->prepare($imgSql);
        $imgStmt->bindParam(':product_id', $product['product_id']);
        $imgStmt->execute();
        $product['images'] = $imgStmt->fetchAll(PDO::FETCH_COLUMN);
        $product['avg_rating'] = $product['avg_rating'] ? round(floatval($product['avg_rating']), 2) : 0;
        $product['review_count'] = intval($product['review_count'] ?? 0);
        
        // Provide fallback image if no images exist
        if (empty($product['main_image']) && empty($product['images'])) {
            $product['main_image'] = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500';
            $product['images'] = ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500'];
        }
    }
    
    Response::success($products, 'Products retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve products: " . $e->getMessage());
    Response::serverError('Failed to retrieve products');
}
?>
