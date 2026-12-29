<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';
require_once __DIR__ . '/../../../includes/OrderStatus.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $token = Auth::getAuthorizationHeader();
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $tokenData = $auth->verifyToken($token);
    
    if (!$tokenData || $tokenData['type'] !== 'admin') {
        Response::error('Unauthorized', 401);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (empty($input['trash_id'])) {
        Response::error('Trash ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    // Get trash item details
    $stmt = $db->prepare("SELECT * FROM trash WHERE trash_id = :trash_id");
    $stmt->execute(['trash_id' => $input['trash_id']]);
    $trashItem = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$trashItem) {
        Response::error('Trash item not found', 404);
    }
    
    // Restore based on type
    if ($trashItem['product_id']) {
        // Restore product
        $updateSql = "UPDATE products SET status = 'ACTIVE', approval_status = 'APPROVED' WHERE product_id = :item_id";
        $updateStmt = $db->prepare($updateSql);
        $updateStmt->execute(['item_id' => $trashItem['product_id']]);
        
        // Get supplier info and send notification
        $supplierSql = "SELECT s.user_id, p.product_name 
                       FROM products p 
                       JOIN supplier s ON p.supplier_id = s.supplier_id 
                       WHERE p.product_id = :product_id";
        $supplierStmt = $db->prepare($supplierSql);
        $supplierStmt->execute(['product_id' => $trashItem['product_id']]);
        $supplier = $supplierStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($supplier) {
            $notifSql = "INSERT INTO notifications (user_id, notification_type, title, message, is_read, created_at) 
                        VALUES (:user_id, 'PRODUCT_RESTORED', 'Product Restored', :message, 0, NOW())";
            $notifStmt = $db->prepare($notifSql);
            $message = "Your product '{$supplier['product_name']}' has been restored by admin and is now live!";
            $notifStmt->execute([
                'user_id' => $supplier['user_id'],
                'message' => $message
            ]);
        }
    } elseif ($trashItem['order_id']) {
        // Restore order
        if (!OrderStatus::isFinal($db, $trashItem['order_id'])) {
            OrderStatus::change($db, $trashItem['order_id'], 'PENDING');
        }
        
        // Get customer info and send notification
        $customerSql = "SELECT c.user_id, o.order_number 
                       FROM orders o 
                       JOIN customer c ON o.customer_id = c.customer_id 
                       WHERE o.order_id = :order_id";
        $customerStmt = $db->prepare($customerSql);
        $customerStmt->execute(['order_id' => $trashItem['order_id']]);
        $customer = $customerStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($customer) {
            $notifSql = "INSERT INTO notifications (user_id, notification_type, title, message, is_read, created_at) 
                        VALUES (:user_id, 'ORDER_RESTORED', 'Order Restored', :message, 0, NOW())";
            $notifStmt = $db->prepare($notifSql);
            $message = "Your order #{$customer['order_number']} has been restored by admin!";
            $notifStmt->execute([
                'user_id' => $customer['user_id'],
                'message' => $message
            ]);
        }
    } elseif ($trashItem['user_id']) {
        // Check if it's a supplier or regular user
        $userStmt = $db->prepare("SELECT role FROM users WHERE user_id = :user_id");
        $userStmt->execute(['user_id' => $trashItem['user_id']]);
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user['role'] === 'SUPPLIER') {
            // Restore supplier
            $updateSql = "UPDATE supplier SET approval_status = 'APPROVED' WHERE user_id = :item_id";
            $updateStmt = $db->prepare($updateSql);
            $updateStmt->execute(['item_id' => $trashItem['user_id']]);
        }
        
        // Restore user status
        $updateSql = "UPDATE users SET status = 'ACTIVE' WHERE user_id = :item_id";
        $updateStmt = $db->prepare($updateSql);
        $updateStmt->execute(['item_id' => $trashItem['user_id']]);
    }
    
    // Mark as restored in trash table
    $restoreSql = "UPDATE trash SET restore_date = NOW() WHERE trash_id = :trash_id";
    $restoreStmt = $db->prepare($restoreSql);
    $restoreStmt->execute(['trash_id' => $input['trash_id']]);
    
    $db->commit();
    
    Response::success([
        'trash_id' => $input['trash_id']
    ], 'Item restored successfully');
    
} catch (InvalidArgumentException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Failed to restore item: " . $e->getMessage());
    Response::serverError('Failed to restore item');
}
?>
