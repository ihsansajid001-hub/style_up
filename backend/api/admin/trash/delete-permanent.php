<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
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
    
    $trash_id = $_GET['trash_id'] ?? null;
    
    if (empty($trash_id)) {
        Response::error('Trash ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    // Get trash item details
    $stmt = $db->prepare("SELECT * FROM trash WHERE trash_id = :trash_id");
    $stmt->execute(['trash_id' => $trash_id]);
    $trashItem = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$trashItem) {
        Response::error('Trash item not found', 404);
    }
    
    // Permanently delete based on type
    if ($trashItem['product_id']) {
        // Delete product images first
        $deleteImgSql = "DELETE FROM product_images WHERE product_id = :item_id";
        $deleteImgStmt = $db->prepare($deleteImgSql);
        $deleteImgStmt->execute(['item_id' => $trashItem['product_id']]);
        
        // Delete product
        $deleteSql = "DELETE FROM products WHERE product_id = :item_id";
        $deleteStmt = $db->prepare($deleteSql);
        $deleteStmt->execute(['item_id' => $trashItem['product_id']]);
    } elseif ($trashItem['order_id']) {
        // Without the payment nobody could refund the customer any more
        $paid = $db->prepare("SELECT COUNT(*) FROM payment WHERE order_id = :item_id AND method = 'STRIPE' AND payment_status = 'COMPLETED'");
        $paid->execute(['item_id' => $trashItem['order_id']]);
        if ($paid->fetchColumn()) {
            throw new InvalidArgumentException('This order was paid. Refund it before deleting it for good');
        }
        
        // Delete the payment and items first, the database refuses to delete the order otherwise
        $deletePayment = $db->prepare("DELETE FROM payment WHERE order_id = :item_id");
        $deletePayment->execute(['item_id' => $trashItem['order_id']]);
        
        $deleteItemsSql = "DELETE FROM order_item WHERE order_id = :item_id";
        $deleteItemsStmt = $db->prepare($deleteItemsSql);
        $deleteItemsStmt->execute(['item_id' => $trashItem['order_id']]);
        
        // Delete order
        $deleteSql = "DELETE FROM orders WHERE order_id = :item_id";
        $deleteStmt = $db->prepare($deleteSql);
        $deleteStmt->execute(['item_id' => $trashItem['order_id']]);
    } elseif ($trashItem['user_id']) {
        // Check if it's a supplier
        $userStmt = $db->prepare("SELECT role FROM users WHERE user_id = :user_id");
        $userStmt->execute(['user_id' => $trashItem['user_id']]);
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user['role'] === 'SUPPLIER') {
            // Delete supplier record first
            $deleteSql = "DELETE FROM supplier WHERE user_id = :item_id";
            $deleteStmt = $db->prepare($deleteSql);
            $deleteStmt->execute(['item_id' => $trashItem['user_id']]);
        }
        
        // Delete user
        $deleteSql = "DELETE FROM users WHERE user_id = :item_id";
        $deleteStmt = $db->prepare($deleteSql);
        $deleteStmt->execute(['item_id' => $trashItem['user_id']]);
    }
    
    // Delete from trash table
    $deleteTrashSql = "DELETE FROM trash WHERE trash_id = :trash_id";
    $deleteTrashStmt = $db->prepare($deleteTrashSql);
    $deleteTrashStmt->execute(['trash_id' => $trash_id]);
    
    $db->commit();
    
    Response::success([
        'trash_id' => $trash_id
    ], 'Item permanently deleted');
    
} catch (InvalidArgumentException $e) {
    $db->rollBack();
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Failed to delete item: " . $e->getMessage());
    Response::serverError('Failed to delete item');
}
?>
