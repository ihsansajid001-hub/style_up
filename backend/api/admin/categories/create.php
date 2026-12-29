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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    if (!$auth->verifyAdminToken($token)) {
        Response::error('Unauthorized', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['name'])) {
        Response::error('Category name is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Check if exists
    $stmt = $db->prepare("SELECT category_id FROM category WHERE LOWER(category_name) = LOWER(:name)");
    $stmt->execute(['name' => $data['name']]);
    
    if ($stmt->fetch()) {
        Response::error('Category already exists', 400);
    }
    
    // Insert
    $query = "INSERT INTO category (category_name, description, image_url, is_active) 
              VALUES (:name, :description, :image, :is_active)";
    
    $stmt = $db->prepare($query);
    $stmt->execute([
        'name' => $data['name'],
        'description' => $data['description'] ?? null,
        'image' => $data['image'] ?? null,
        'is_active' => isset($data['is_active']) ? (int)$data['is_active'] : 1
    ]);
    
    Response::success(['id' => $db->lastInsertId(), 'name' => $data['name']], 'Category created successfully');
    
} catch (Exception $e) {
    error_log("Failed to create category: " . $e->getMessage());
    Response::serverError('Failed to create category');
}
?>
