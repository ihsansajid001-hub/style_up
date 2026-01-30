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

    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['product_id'])) {
        Response::error('Product ID is required', 400);
    }

    $db = Database::getInstance()->getConnection();
    
    // Remove from wishlist
    $stmt = $db->prepare("DELETE FROM wishlist WHERE user_id = :user_id AND product_id = :product_id");
    $stmt->execute([
        'user_id' => $user['id'],
        'product_id' => $data['product_id']
    ]);
    
    Response::success(['message' => 'Product removed from wishlist']);
    
} catch (Exception $e) {
    Response::error('Server error: ' . $e->getMessage(), 500);
}
