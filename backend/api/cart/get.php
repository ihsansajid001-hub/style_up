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
    
    $sql = "SELECT ci.*, p.product_name, p.price, (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as image_url
            FROM cart c
            JOIN cart_item ci ON c.cart_id = ci.cart_id
            JOIN products p ON ci.product_id = p.product_id
            WHERE c.customer_id = :customer_id";
    
    $stmt = $db->prepare($sql);
    $stmt->execute(['customer_id' => $tokenData['customer_id']]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['items' => $items], 'Cart retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve cart: " . $e->getMessage());
    Response::serverError('Failed to retrieve cart');
}
?>
