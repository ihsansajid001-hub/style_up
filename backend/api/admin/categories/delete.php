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

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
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
    
    $categoryId = $_GET['id'] ?? null;
    
    if (empty($categoryId)) {
        Response::error('Category ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Check if category has products
    $stmt = $db->prepare("SELECT COUNT(*) as count FROM products WHERE category_id = :category_id");
    $stmt->execute(['category_id' => $categoryId]);
    $result = $stmt->fetch();
    
    if ($result['count'] > 0) {
        Response::error('Cannot delete category with existing products', 400);
    }
    
    // Delete category
    $stmt = $db->prepare("DELETE FROM category WHERE category_id = :id");
    $stmt->execute(['id' => $categoryId]);
    
    Response::success(null, 'Category deleted successfully');
    
} catch (Exception $e) {
    error_log("Failed to delete category: " . $e->getMessage());
    Response::serverError('Failed to delete category');
}
?>
