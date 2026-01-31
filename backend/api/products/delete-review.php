<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::error('Method not allowed', 405);
}

try {
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData) {
        Response::error('Unauthorized', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['review_id'])) {
        Response::error('Review ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get customer_id if customer
    if ($userData['role'] === 'CUSTOMER') {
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
    }
    
    // Delete review (admin can delete any, customer only their own)
    $stmt = $db->prepare("DELETE FROM product_review WHERE review_id = :review_id");
    $stmt->execute(['review_id' => $data['review_id']]);
    
    Response::success([], 'Review deleted successfully');
    
} catch (Exception $e) {
    error_log("Delete review error: " . $e->getMessage());
    Response::serverError('Failed to delete review');
}
?>
