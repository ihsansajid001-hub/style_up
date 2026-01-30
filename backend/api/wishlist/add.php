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
    
    // Check if product exists
    $stmt = $db->prepare("SELECT id FROM products WHERE id = :product_id AND is_active = 1");
    $stmt->execute(['product_id' => $data['product_id']]);
    
    if (!$stmt->fetch()) {
        Response::error('Product not found', 404);
    }
    
    // Check if already in wishlist
    $stmt = $db->prepare("SELECT id FROM wishlist WHERE user_id = :user_id AND product_id = :product_id");
    $stmt->execute([
        'user_id' => $user['id'],
        'product_id' => $data['product_id']
    ]);
    
    if ($stmt->fetch()) {
        Response::success(['message' => 'Product already in wishlist']);
    }
    
    // Add to wishlist
    $stmt = $db->prepare("INSERT INTO wishlist (user_id, product_id) VALUES (:user_id, :product_id)");
    $stmt->execute([
        'user_id' => $user['id'],
        'product_id' => $data['product_id']
    ]);
    
    Response::success([
        'message' => 'Product added to wishlist',
        'wishlist_id' => $db->lastInsertId()
    ]);
    
} catch (Exception $e) {
    Response::error('Server error: ' . $e->getMessage(), 500);
}
