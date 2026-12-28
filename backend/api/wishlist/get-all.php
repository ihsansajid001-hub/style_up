<?php
require_once '../../config/database.php';
require_once '../../config/cors.php';
require_once '../../includes/Auth.class.php';
require_once '../../includes/Response.class.php';

header('Content-Type: application/json');

try {
    $auth = new Auth();
    $user = $auth->validateToken();
    
    if (!$user || !$user['customer_id']) {
        Response::error('Unauthorized - Customer login required', 401);
    }

    $db = Database::getInstance()->getConnection();
    
    // Get wishlist with product details
    $stmt = $db->prepare("
        SELECT 
            w.wishlist_id,
            w.created_at as added_at,
            p.product_id as id,
            p.product_name as name,
            p.price,
            p.stock_quantity as quantity,
            p.status as is_active,
            c.category_name as category,
            pi.image_url as image
        FROM wishlist w
        INNER JOIN products p ON w.product_id = p.product_id
        INNER JOIN category c ON p.category_id = c.category_id
        LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = 1
        WHERE w.customer_id = :customer_id
        ORDER BY w.created_at DESC
    ");
    
    $stmt->execute(['customer_id' => $user['customer_id']]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format items for frontend
    foreach ($items as &$item) {
        $item['id'] = (string)$item['id'];
        $item['is_active'] = $item['is_active'] === 'ACTIVE';
        
        // Provide fallback image if no image exists
        if (empty($item['image'])) {
            $item['image'] = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500';
        }
    }
    
    Response::success([
        'items' => $items,
        'count' => count($items)
    ]);
    
} catch (Exception $e) {
    error_log("Server error: " . $e->getMessage());
    Response::serverError('Server error');
}
