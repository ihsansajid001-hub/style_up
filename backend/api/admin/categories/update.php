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

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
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
    
    if (empty($data['id'])) {
        Response::error('Category ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Build update query
    $updates = [];
    $params = ['id' => $data['id']];
    
    if (isset($data['name'])) {
        $updates[] = "category_name = :name";
        $params['name'] = $data['name'];
    }
    
    if (isset($data['description'])) {
        $updates[] = "description = :description";
        $params['description'] = $data['description'];
    }
    
    if (isset($data['image'])) {
        $updates[] = "image_url = :image";
        $params['image'] = $data['image'];
    }
    
    if (isset($data['is_active'])) {
        $updates[] = "is_active = :is_active";
        $params['is_active'] = (int)$data['is_active'];
    }
    
    if (empty($updates)) {
        Response::error('No fields to update', 400);
    }
    
    $query = "UPDATE category SET updated_at = NOW(), " . implode(', ', $updates) . " WHERE category_id = :id";
    $stmt = $db->prepare($query);
    $stmt->execute($params);
    
    Response::success(null, 'Category updated successfully');
    
} catch (Exception $e) {
    error_log("Failed to update category: " . $e->getMessage());
    Response::serverError('Failed to update category');
}
?>
