<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    if (empty($_GET['product_id'])) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    $stmt = $db->prepare("
        SELECT image_id, image_url, is_primary, display_order, created_at
        FROM product_images
        WHERE product_id = :product_id
        ORDER BY is_primary DESC, display_order ASC
    ");
    $stmt->execute(['product_id' => $_GET['product_id']]);
    $images = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success([
        'images' => $images,
        'count' => count($images),
        'max_allowed' => 6,
        'can_add_more' => count($images) < 6
    ], 'Images retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get images error: " . $e->getMessage());
    Response::serverError('Failed to retrieve images');
}
?>
