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
    
    // Get all active categories with product counts (public endpoint - no auth required)
    $query = "
        SELECT 
            c.category_id as id,
            c.category_name as name,
            c.description,
            c.image_url as image,
            c.is_active,
            COUNT(p.product_id) as product_count
        FROM category c
        LEFT JOIN products p ON c.category_id = p.category_id
        WHERE c.is_active = 1
        GROUP BY c.category_id, c.category_name, c.description, c.image_url, c.is_active
        ORDER BY c.category_name ASC
    ";
    
    $stmt = $db->query($query);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format the response
    $formattedCategories = array_map(function($cat) {
        $count = (int)$cat['product_count'];
        
        // Format count display: show exact number if < 50, otherwise show "50+"
        if ($count >= 50) {
            $countDisplay = '50+ Items';
        } else if ($count > 0) {
            $countDisplay = $count . ' Item' . ($count !== 1 ? 's' : '');
        } else {
            $countDisplay = 'No Items';
        }
        
        return [
            'id' => (int)$cat['id'],
            'name' => $cat['name'],
            'slug' => strtolower(str_replace(' ', '-', $cat['name'])),
            'description' => $cat['description'],
            'image' => $cat['image'],
            'is_active' => (bool)$cat['is_active'],
            'product_count' => $count,
            'count_display' => $countDisplay
        ];
    }, $categories);
    
    Response::success($formattedCategories, 'Categories retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve categories: " . $e->getMessage());
    Response::serverError('Failed to retrieve categories');
}
?>
