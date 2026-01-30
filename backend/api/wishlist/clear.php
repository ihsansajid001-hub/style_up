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
    
    // Clear all wishlist items for user
    $stmt = $db->prepare("DELETE FROM wishlist WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $user['id']]);
    
    Response::success(['message' => 'Wishlist cleared']);
    
} catch (Exception $e) {
    Response::error('Server error: ' . $e->getMessage(), 500);
}
