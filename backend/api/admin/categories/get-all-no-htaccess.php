<?php
// Alternative endpoint that doesn't rely on .htaccess
// Set CORS headers at the very top
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
} else {
    header('Access-Control-Allow-Origin: *');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Max-Age: 86400');
header('Content-Type: application/json; charset=UTF-8');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Now load the rest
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
            c.category_description as description,
            c.category_image as image,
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
    Response::error('Failed to retrieve categories: ' . $e->getMessage(), 500);
}
?>
