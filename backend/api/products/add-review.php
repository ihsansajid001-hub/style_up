<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify customer token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData || $userData['role'] !== 'CUSTOMER') {
        Response::error('Unauthorized - Customer access required', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    if (empty($data['product_id']) || empty($data['rating'])) {
        Response::error('Product ID and rating are required', 400);
    }
    
    // Validate rating (1-5 stars)
    $rating = intval($data['rating']);
    $comment = trim((string)($data['comment'] ?? $data['review_text'] ?? ''));
    
    if (strlen($comment) > 5000) {
        Response::error('Your review is too long', 400);
    }
    
    if ($rating < 1 || $rating > 5) {
        Response::error('Rating must be between 1 and 5 stars', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get customer_id from user_id
    $stmt = $db->prepare("SELECT customer_id FROM customer WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['user_id']]);
    $customer = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$customer) {
        Response::error('Customer not found', 404);
    }
    
    // Check if product exists
    $stmt = $db->prepare("SELECT product_id FROM products WHERE product_id = :product_id AND status = 'ACTIVE' AND approval_status = 'APPROVED'");
    $stmt->execute(['product_id' => $data['product_id']]);
    if (!$stmt->fetch()) {
        Response::error('Product not found', 404);
    }
    
    // Check if customer already reviewed this product
    $stmt = $db->prepare("
        SELECT review_id FROM product_review 
        WHERE customer_id = :customer_id AND product_id = :product_id
    ");
    $stmt->execute([
        'customer_id' => $customer['customer_id'],
        'product_id' => $data['product_id']
    ]);
    
    if ($stmt->fetch()) {
        Response::error('You have already reviewed this product', 400);
    }
    
    // Insert review
    $stmt = $db->prepare("
        INSERT INTO product_review (customer_id, product_id, rating, comment, review_text, created_at)
        VALUES (:customer_id, :product_id, :rating, :comment, :review_text, NOW())
    ");
    
    $stmt->execute([
        'customer_id' => $customer['customer_id'],
        'product_id' => $data['product_id'],
        'rating' => $rating,
        'comment' => $comment === '' ? null : $comment,
        'review_text' => $comment === '' ? null : $comment
    ]);
    
    $reviewId = $db->lastInsertId();
    
    Response::success([
        'review_id' => $reviewId,
        'rating' => $rating
    ], 'Review submitted successfully');
    
} catch (Exception $e) {
    error_log("Add review error: " . $e->getMessage());
    Response::serverError('Failed to submit review');
}
?>
