<?php
// CORS headers are set in root .htaccess - no need to set them here
require_once __DIR__ . '/../../../config/cors.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify admin token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    if (!$auth->verifyAdminToken($token)) {
        Response::error('Unauthorized', 401);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get all categories with product count from the category table
    $query = "
        SELECT 
            c.category_id as id,
            c.category_name as name,
            c.description as description,
            c.image_url as image,
            c.is_active,
            COUNT(p.product_id) as product_count
        FROM category c
        LEFT JOIN products p ON c.category_id = p.category_id
        GROUP BY c.category_id
        ORDER BY c.category_name ASC
    ";
    
    $stmt = $db->query($query);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format the response
    $formattedCategories = array_map(function($cat) {
        return [
            'id' => $cat['id'],
            'name' => $cat['name'],
            'description' => $cat['description'],
            'image' => $cat['image'],
            'is_active' => (bool)$cat['is_active'],
            'product_count' => (int)$cat['product_count']
        ];
    }, $categories);
    
    Response::success($formattedCategories, 'Categories retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve categories: " . $e->getMessage());
    Response::serverError('Failed to retrieve categories');
}
?>
