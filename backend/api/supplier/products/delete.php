<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';
require_once __DIR__ . '/../../../includes/ActivityLogger.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $userData = $auth->verifyToken(Auth::getAuthorizationHeader());
    
    if (!$userData || $userData['role'] !== 'SUPPLIER' || !$userData['supplier_id']) {
        Response::unauthorized('Supplier access required');
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    $db = Database::getInstance()->getConnection();
    
    $stmt = $db->prepare("SELECT p.product_name FROM products p
                          WHERE p.product_id = :product_id AND p.supplier_id = :supplier_id
                          AND NOT EXISTS (SELECT 1 FROM trash t WHERE t.product_id = p.product_id AND t.restore_date IS NULL)");
    $stmt->execute(['product_id' => $data['id'] ?? 0, 'supplier_id' => $userData['supplier_id']]);
    $name = $stmt->fetchColumn();
    
    if ($name === false) {
        Response::forbidden('Product not found or access denied');
    }
    
    // Old orders still point to the product, so it goes to the trash like admin deletions do
    $db->beginTransaction();
    $db->prepare("INSERT INTO trash (product_id, delete_date) VALUES (:product_id, NOW())")->execute(['product_id' => $data['id']]);
    $db->prepare("UPDATE products SET status = 'INACTIVE' WHERE product_id = :product_id")->execute(['product_id' => $data['id']]);
    $db->commit();
    
    (new ActivityLogger())->logProductAction($userData['user_id'], 'supplier', 'deleted', $name);
    
    Response::success(['id' => $data['id']], 'Product deleted successfully');
    
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Supplier delete product error: " . $e->getMessage());
    Response::serverError('Failed to delete product');
}
