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

    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['product_id'])) {
        Response::error('Product ID is required', 400);
    }

    $db = Database::getInstance()->getConnection();
    
    // Remove from wishlist
    $stmt = $db->prepare("DELETE FROM wishlist WHERE customer_id = :customer_id AND product_id = :product_id");
    $stmt->execute([
        'customer_id' => $user['customer_id'],
        'product_id' => $data['product_id']
    ]);
    
    Response::success(['message' => 'Product removed from wishlist']);
    
} catch (Exception $e) {
    error_log("Server error: " . $e->getMessage());
    Response::serverError('Server error');
}
