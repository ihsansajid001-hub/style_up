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
    
    // Clear all wishlist items for this customer
    $stmt = $db->prepare("DELETE FROM wishlist WHERE customer_id = :customer_id");
    $stmt->execute(['customer_id' => $user['customer_id']]);
    
    Response::success(['message' => 'Wishlist cleared']);
    
} catch (Exception $e) {
    error_log("Server error: " . $e->getMessage());
    Response::serverError('Server error');
}
