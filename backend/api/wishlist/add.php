<?php
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 0); // Don't display errors in output
ini_set('log_errors', 1);

require_once '../../config/database.php';
require_once '../../config/cors.php';
require_once '../../includes/Auth.class.php';
require_once '../../includes/Response.class.php';

header('Content-Type: application/json');

try {
    $auth = new Auth();
    $user = $auth->validateToken();
    
    if (!$user) {
        Response::error('Unauthorized - Please login', 401);
    }
    
    if (!isset($user['customer_id']) || empty($user['customer_id'])) {
        Response::error('Customer account required. Suppliers cannot use wishlist.', 403);
    }

    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['product_id'])) {
        Response::error('Product ID is required', 400);
    }

    $db = Database::getInstance()->getConnection();
    
    // Check if product exists
    $stmt = $db->prepare("SELECT product_id FROM products WHERE product_id = :product_id AND status = 'ACTIVE'");
    $stmt->execute(['product_id' => $data['product_id']]);
    
    if (!$stmt->fetch()) {
        Response::error('Product not found or inactive', 404);
    }
    
    // Check if already in wishlist
    $stmt = $db->prepare("SELECT wishlist_id FROM wishlist WHERE customer_id = :customer_id AND product_id = :product_id");
    $stmt->execute([
        'customer_id' => $user['customer_id'],
        'product_id' => $data['product_id']
    ]);
    
    if ($stmt->fetch()) {
        Response::success(['message' => 'Product already in wishlist']);
    }
    
    // Add to wishlist
    $stmt = $db->prepare("INSERT INTO wishlist (customer_id, product_id, created_at) VALUES (:customer_id, :product_id, NOW())");
    $stmt->execute([
        'customer_id' => $user['customer_id'],
        'product_id' => $data['product_id']
    ]);
    
    Response::success([
        'message' => 'Product added to wishlist',
        'wishlist_id' => $db->lastInsertId()
    ]);
    
} catch (PDOException $e) {
    error_log("Wishlist DB Error: " . $e->getMessage());
    Response::error('Database error: ' . $e->getMessage(), 500);
} catch (Exception $e) {
    error_log("Wishlist Error: " . $e->getMessage());
    Response::error('Server error: ' . $e->getMessage(), 500);
}
