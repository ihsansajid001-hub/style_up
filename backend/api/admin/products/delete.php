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
    
    // Log the received product ID for debugging
    error_log("Attempting to delete product with ID: " . $productId);
    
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
        // Log available products for debugging
        $allProducts = $db->query("SELECT product_id, product_name FROM products LIMIT 10")->fetchAll(PDO::FETCH_ASSOC);
        error_log("Product not found. Available products: " . json_encode($allProducts));
        Response::error('Product not found in database. Product ID: ' . $productId, 404);
    }
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Send notification to supplier
        if ($product['supplier_user_id']) {
            $notificationMessage = "Your product \"{$product['product_name']}\" has been deleted by admin. Reason: {$reason}";
            
            $stmt = $db->prepare("
                INSERT INTO notifications (user_id, notification_type, title, message, created_at)
                VALUES (:user_id, 'PRODUCT_DELETED', 'Product Deleted by Admin', :message, NOW())
            ");
            $stmt->execute([
                'user_id' => $product['supplier_user_id'],
                'message' => $notificationMessage
            ]);
        }
        
        // Move to trash (soft delete)
        $stmt = $db->prepare("INSERT INTO trash (product_id, deleted_by, delete_date) VALUES (:product_id, :admin_id, NOW())");
        $stmt->execute([
            'product_id' => $productId,
            'admin_id' => $adminData['admin_id']
        ]);
        
        // Mark product as inactive (soft delete)
        $stmt = $db->prepare("UPDATE products SET status = 'INACTIVE', approval_status = 'REJECTED' WHERE product_id = :product_id");
        $stmt->execute(['product_id' => $productId]);
        
        if ($stmt->rowCount() === 0) {
            throw new InvalidArgumentException('Product not found');
        }
        
        $db->commit();
        Response::success([
            'id' => $productId,
            'reason' => $reason,
            'supplier_notified' => !empty($product['supplier_user_id'])
        ], 'Product moved to trash successfully');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Failed to delete product: " . $e->getMessage());
    Response::serverError('Failed to delete product');
}
?>
