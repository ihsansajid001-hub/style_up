<?php
require_once __DIR__ . '/../../../config/cors.php';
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
    $tokenData = $auth->verifyToken($token);
    
    if (!$tokenData || $tokenData['type'] !== 'admin') {
        Response::error('Unauthorized', 401);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (empty($input['item_type']) || empty($input['item_id'])) {
        Response::error('Item type and ID are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    $admin_id = $tokenData['admin_id'];
    
    $item_type = $input['item_type'];
    $item_id = $input['item_id'];
    
    if (!in_array($item_type, ['product', 'user', 'supplier'], true)) {
        Response::error('Invalid item type', 400);
    }
    
    // The trash table stores suppliers by their user_id
    $trash_item_id = $item_id;
    if ($item_type === 'supplier') {
        $stmt = $db->prepare("SELECT user_id FROM supplier WHERE supplier_id = :supplier_id");
        $stmt->execute(['supplier_id' => $item_id]);
        $trash_item_id = $stmt->fetchColumn();
        
        if (!$trash_item_id) {
            Response::error('Supplier not found', 404);
        }
    }
    
    // Start transaction
    $db->beginTransaction();
    
    // Insert into trash table
    $sql = "INSERT INTO trash (";
    
    if ($item_type === 'product') {
        $sql .= "product_id";
    } elseif ($item_type === 'user') {
        $sql .= "user_id";
    } elseif ($item_type === 'supplier') {
        // For supplier, we store the user_id
        $sql .= "user_id";
    }
    
    $sql .= ", deleted_by, delete_date) VALUES (:item_id, :admin_id, NOW())";
    
    $stmt = $db->prepare($sql);
    $stmt->execute([
        'item_id' => $trash_item_id,
        'admin_id' => $admin_id
    ]);
    
    // Soft delete: Update status to INACTIVE or deleted
    if ($item_type === 'product') {
        $updateSql = "UPDATE products SET status = 'INACTIVE', approval_status = 'REJECTED' WHERE product_id = :item_id";
    } elseif ($item_type === 'user') {
        $updateSql = "UPDATE users SET status = 'INACTIVE' WHERE user_id = :item_id";
    } elseif ($item_type === 'supplier') {
        $updateSql = "UPDATE supplier SET approval_status = 'REJECTED' WHERE supplier_id = :item_id";
    }
    
    $updateStmt = $db->prepare($updateSql);
    $updateStmt->execute(['item_id' => $item_id]);
    
    $db->commit();
    
    Response::success([
        'item_id' => $item_id,
        'item_type' => $item_type
    ], 'Item moved to trash successfully');
    
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Failed to move item to trash: " . $e->getMessage());
    Response::serverError('Failed to move item to trash');
}
?>
