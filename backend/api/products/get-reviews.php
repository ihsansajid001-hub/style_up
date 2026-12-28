<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    if (empty($_GET['product_id'])) {
        Response::error('Product ID is required', 400);
    }
    
    // Reviews are public. With a login the customer's own review is marked.
    $header = Auth::getAuthorizationHeader();
    $userData = $header ? (new Auth())->verifyToken($header) : false;
    $customerId = $userData ? $userData['customer_id'] : null;
    
    $db = Database::getInstance()->getConnection();
    
    $stmt = $db->prepare("
        SELECT pr.review_id, pr.rating, COALESCE(pr.review_text, pr.comment) as comment, pr.created_at,
               pr.customer_id, c.full_name as customer_name, c.profile_picture,
               EXISTS (SELECT 1 FROM order_item oi INNER JOIN orders o ON oi.order_id = o.order_id
                       WHERE o.customer_id = pr.customer_id AND oi.product_id = pr.product_id
                       AND oi.status IN ('SHIPPED', 'DELIVERED')) as verified
        FROM product_review pr
        INNER JOIN customer c ON pr.customer_id = c.customer_id
        WHERE pr.product_id = :product_id
        ORDER BY pr.created_at DESC, pr.review_id DESC
    ");
    $stmt->execute(['product_id' => $_GET['product_id']]);
    
    $reviews = [];
    $breakdown = array_fill_keys([5, 4, 3, 2, 1], 0);
    $sum = 0;
    
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $breakdown[(int)$row['rating']]++;
        $sum += $row['rating'];
        $row['rating'] = (int)$row['rating'];
        $row['verified'] = (bool)$row['verified'];
        $row['is_mine'] = $customerId !== null && $row['customer_id'] == $customerId;
        unset($row['customer_id']);
        $reviews[] = $row;
    }
    
    Response::success([
        'reviews' => $reviews,
        'stats' => [
            'average_rating' => $reviews ? round($sum / count($reviews), 1) : 0,
            'total_reviews' => count($reviews),
            'rating_breakdown' => $breakdown
        ]
    ], 'Reviews retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get reviews error: " . $e->getMessage());
    Response::serverError('Failed to retrieve reviews');
}
