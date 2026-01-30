<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify admin token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $adminData = $auth->verifyAdminToken($token);
    if (!$adminData) {
        Response::error('Unauthorized', 401);
    }
    
    // Get product ID and reason
    if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $productId = $_GET['id'] ?? null;
        $reason = $_GET['reason'] ?? 'No reason provided';
    } else {
        $data = json_decode(file_get_contents('php://input'), true);
        $productId = $data['id'] ?? null;
        $reason = $data['reason'] ?? 'No reason provided';
    }
    
    if (empty($productId)) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get product and supplier information before deletion
    $stmt = $db->prepare("
        SELECT p.*, s.user_id as supplier_user_id, s.business_name as supplier_name
        FROM products p
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        WHERE p.product_id = :product_id
    ");
    $stmt->execute(['product_id' => $productId]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$product) {
        Response::error('Product not found', 404);
    }
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Send notification to supplier
        if ($product['supplier_user_id']) {
            $notificationMessage = "Your product \"{$product['product_name']}\" has been deleted by admin. Reason: {$reason}";
            
            $stmt = $db->prepare("
                INSERT INTO notifications (user_id, type, title, message, created_at)
                VALUES (:user_id, 'PRODUCT_DELETED', 'Product Deleted by Admin', :message, NOW())
            ");
            $stmt->execute([
                'user_id' => $product['supplier_user_id'],
                'message' => $notificationMessage
            ]);
        }
        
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
        Response::success([
            'id' => $productId,
            'reason' => $reason,
            'supplier_notified' => !empty($product['supplier_user_id'])
        ], 'Product deleted successfully and supplier notified');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (Exception $e) {
    Response::error('Failed to delete product: ' . $e->getMessage(), 500);
}
?>
