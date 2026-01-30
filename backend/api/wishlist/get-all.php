<?php
require_once '../../config/database.php';
require_once '../../config/cors.php';
require_once '../../includes/Auth.class.php';
require_once '../../includes/Response.class.php';

header('Content-Type: application/json');

try {
    $auth = new Auth();
    $user = $auth->validateToken();
    
    if (!$user) {
        Response::error('Unauthorized', 401);
    }

    $db = Database::getInstance()->getConnection();
    
    // Get wishlist with product details
    $stmt = $db->prepare("
        SELECT 
            w.id as wishlist_id,
            w.created_at as added_at,
            p.id,
            p.name,
            p.slug,
            p.price,
            p.compare_price,
            p.main_image as image,
            p.quantity,
            p.is_active,
            c.name as category,
            c.slug as category_slug
        FROM wishlist w
        INNER JOIN products p ON w.product_id = p.id
        INNER JOIN categories c ON p.category_id = c.id
        WHERE w.user_id = :user_id
        ORDER BY w.created_at DESC
    ");
    
    $stmt->execute(['user_id' => $user['id']]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success([
        'items' => $items,
        'count' => count($items)
    ]);
    
} catch (Exception $e) {
    Response::error('Server error: ' . $e->getMessage(), 500);
}
