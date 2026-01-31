<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    if (empty($_GET['product_id'])) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get all reviews for product
    $stmt = $db->prepare("
        SELECT 
            pr.review_id,
            pr.rating,
            pr.comment,
            pr.review_text,
            pr.created_at,
            c.full_name as customer_name,
            c.profile_picture
        FROM product_review pr
        INNER JOIN customer c ON pr.customer_id = c.customer_id
        WHERE pr.product_id = :product_id
        ORDER BY pr.created_at DESC
    ");
    $stmt->execute(['product_id' => $_GET['product_id']]);
    $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Calculate average rating
    $stmt = $db->prepare("
        SELECT 
            AVG(rating) as avg_rating,
            COUNT(*) as total_reviews,
            SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star,
            SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star,
            SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star,
            SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two_star,
            SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one_star
        FROM product_review
        WHERE product_id = :product_id
    ");
    $stmt->execute(['product_id' => $_GET['product_id']]);
    $stats = $stmt->fetch(PDO::FETCH_ASSOC);
    
    Response::success([
        'reviews' => $reviews,
        'stats' => [
            'average_rating' => round($stats['avg_rating'], 1),
            'total_reviews' => intval($stats['total_reviews']),
            'rating_breakdown' => [
                '5' => intval($stats['five_star']),
                '4' => intval($stats['four_star']),
                '3' => intval($stats['three_star']),
                '2' => intval($stats['two_star']),
                '1' => intval($stats['one_star'])
            ]
        ]
    ], 'Reviews retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get reviews error: " . $e->getMessage());
    Response::serverError('Failed to retrieve reviews');
}
?>
