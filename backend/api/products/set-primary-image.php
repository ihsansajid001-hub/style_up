<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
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
    
    if (empty($data['image_id'])) {
        Response::error('Image ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get image details
    $stmt = $db->prepare("SELECT product_id FROM product_images WHERE image_id = :image_id");
    $stmt->execute(['image_id' => $data['image_id']]);
    $image = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$image) {
        Response::error('Image not found', 404);
    }
    
    $db->beginTransaction();
    
    // Unset all primary images for this product
    $stmt = $db->prepare("UPDATE product_images SET is_primary = 0 WHERE product_id = :product_id");
    $stmt->execute(['product_id' => $image['product_id']]);
    
    // Set new primary
    $stmt = $db->prepare("UPDATE product_images SET is_primary = 1 WHERE image_id = :image_id");
    $stmt->execute(['image_id' => $data['image_id']]);
    
    $db->commit();
    
    Response::success([], 'Primary image updated successfully');
    
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Set primary image error: " . $e->getMessage());
    Response::serverError('Failed to set primary image');
}
?>
