<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::error('Method not allowed', 405);
}

try {
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData || $userData['role'] !== 'CUSTOMER') {
        Response::error('Unauthorized', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['review_id'])) {
        Response::error('Review ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get customer_id
    $stmt = $db->prepare("SELECT customer_id FROM customer WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['user_id']]);
    $customer = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Verify review belongs to customer
    $stmt = $db->prepare("
        SELECT review_id FROM product_review 
        WHERE review_id = :review_id AND customer_id = :customer_id
    ");
    $stmt->execute([
        'review_id' => $data['review_id'],
        'customer_id' => $customer['customer_id']
    ]);
    
    if (!$stmt->fetch()) {
        Response::error('Review not found or access denied', 404);
    }
    
    // Build update query
    $updateFields = [];
    $params = ['review_id' => $data['review_id']];
    
    if (isset($data['rating'])) {
        $rating = intval($data['rating']);
        if ($rating < 1 || $rating > 5) {
            Response::error('Rating must be between 1 and 5', 400);
        }
        $updateFields[] = "rating = :rating";
        $params['rating'] = $rating;
    }
    
    if (isset($data['comment'])) {
        $updateFields[] = "comment = :comment";
        $params['comment'] = $data['comment'];
    }
    
    if (isset($data['review_text'])) {
        $updateFields[] = "review_text = :review_text";
        $params['review_text'] = $data['review_text'];
    }
    
    if (empty($updateFields)) {
        Response::error('No fields to update', 400);
    }
    
    $sql = "UPDATE product_review SET " . implode(', ', $updateFields) . " WHERE review_id = :review_id";
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    
    Response::success([], 'Review updated successfully');
    
} catch (Exception $e) {
    error_log("Update review error: " . $e->getMessage());
    Response::serverError('Failed to update review');
}
?>
