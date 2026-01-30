<?php
// CORS headers are set in root .htaccess - no need to set them here
// This prevents duplicate headers

// Handle OPTIONS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Get all active categories (public endpoint - no auth required)
    $query = "
        SELECT 
            category_id as id,
            category_name as name,
            description,
            image_url as image,
            is_active
        FROM category
        WHERE is_active = 1
        ORDER BY category_name ASC
    ";
    
    $stmt = $db->query($query);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format the response
    $formattedCategories = array_map(function($cat) {
        return [
            'id' => (int)$cat['id'],
            'name' => $cat['name'],
            'slug' => strtolower(str_replace(' ', '-', $cat['name'])),
            'description' => $cat['description'],
            'image' => $cat['image'],
            'is_active' => (bool)$cat['is_active']
        ];
    }, $categories);
    
    Response::success($formattedCategories, 'Categories retrieved successfully');
    
} catch (Exception $e) {
    Response::error('Failed to retrieve categories: ' . $e->getMessage(), 500);
}
?>
