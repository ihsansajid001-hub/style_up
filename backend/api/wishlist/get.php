<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $tokenData = $auth->verifyToken($token);
    
    if (!$tokenData || $tokenData['role'] !== 'CUSTOMER') {
        Response::error('Unauthorized', 401);
    }
    
    $db = Database::getInstance()->getConnection();
    
    $sql = "SELECT w.*, p.product_name, p.price, (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as image_url
            FROM wishlist w
            JOIN products p ON w.product_id = p.product_id
            WHERE w.customer_id = :customer_id";
    
    $stmt = $db->prepare($sql);
    $stmt->execute(['customer_id' => $tokenData['customer_id']]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['items' => $items], 'Wishlist retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve wishlist: " . $e->getMessage());
    Response::serverError('Failed to retrieve wishlist');
}
?>
