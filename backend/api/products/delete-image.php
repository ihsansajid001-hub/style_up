<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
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
    $stmt = $db->prepare("
        SELECT pi.*, p.supplier_id 
        FROM product_images pi
        INNER JOIN products p ON pi.product_id = p.product_id
        WHERE pi.image_id = :image_id
    ");
    $stmt->execute(['image_id' => $data['image_id']]);
    $image = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$image) {
        Response::error('Image not found', 404);
    }
    
    // Check permission (supplier owns product or admin)
    if (!in_array($userData['role'], ['SUPPLIER', 'ADMIN'], true)) {
        Response::error('Access denied', 403);
    }
    
    if ($userData['role'] === 'SUPPLIER') {
        $stmt = $db->prepare("SELECT user_id FROM supplier WHERE supplier_id = :supplier_id");
        $stmt->execute(['supplier_id' => $image['supplier_id']]);
        $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$supplier || $supplier['user_id'] != $userData['user_id']) {
            Response::error('Access denied', 403);
        }
    }
    
    // Delete image
    $stmt = $db->prepare("DELETE FROM product_images WHERE image_id = :image_id");
    $stmt->execute(['image_id' => $data['image_id']]);
    
    // If deleted image was primary, set another as primary
    if ($image['is_primary']) {
        $stmt = $db->prepare("
            UPDATE product_images 
            SET is_primary = 1 
            WHERE image_id = (SELECT image_id FROM product_images WHERE product_id = :product_id ORDER BY display_order, image_id LIMIT 1)
        ");
        $stmt->execute(['product_id' => $image['product_id']]);
    }
    
    Response::success([], 'Image deleted successfully');
    
} catch (Exception $e) {
    error_log("Delete image error: " . $e->getMessage());
    Response::serverError('Failed to delete image');
}
?>
