<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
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
    
    $productId = $_GET['id'] ?? null;
    
    if (empty($productId)) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Delete related records first
        $db->prepare("DELETE FROM product_images WHERE product_id = :product_id")->execute(['product_id' => $productId]);
        $db->prepare("DELETE FROM product_review WHERE product_id = :product_id")->execute(['product_id' => $productId]);
        $db->prepare("DELETE FROM wishlist WHERE product_id = :product_id")->execute(['product_id' => $productId]);
        $db->prepare("DELETE FROM cart_item WHERE product_id = :product_id")->execute(['product_id' => $productId]);
        
        // Delete product
        $stmt = $db->prepare("DELETE FROM products WHERE product_id = :product_id");
        $stmt->execute(['product_id' => $productId]);
        
        if ($stmt->rowCount() === 0) {
            throw new Exception('Product not found');
        }
        
        $db->commit();
        Response::success(['id' => $productId], 'Product deleted successfully');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (Exception $e) {
    Response::error('Failed to delete product: ' . $e->getMessage(), 500);
}
?>
