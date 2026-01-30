<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify supplier token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData || $userData['role'] !== 'SUPPLIER') {
        Response::error('Unauthorized - Supplier access required', 401);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get supplier ID
    $stmt = $db->prepare("SELECT id FROM suppliers WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['id']]);
    $supplier = $stmt->fetch();
    
    if (!$supplier) {
        Response::error('Supplier not found', 404);
    }
    
    $supplierId = $supplier['id'];
    
    // Get total products
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM products WHERE supplier_id = :supplier_id");
    $stmt->execute(['supplier_id' => $supplierId]);
    $totalProducts = $stmt->fetch()['total'];
    
    // Get active orders
    $stmt = $db->prepare("
        SELECT COUNT(DISTINCT o.id) as total
        FROM orders o
        INNER JOIN order_items oi ON o.id = oi.order_id
        WHERE oi.supplier_id = :supplier_id AND o.status NOT IN ('DELIVERED', 'CANCELLED')
    ");
    $stmt->execute(['supplier_id' => $supplierId]);
    $activeOrders = $stmt->fetch()['total'];
    
    // Get total revenue
    $stmt = $db->prepare("
        SELECT COALESCE(SUM(oi.subtotal), 0) as total
        FROM order_items oi
        INNER JOIN orders o ON oi.order_id = o.id
        WHERE oi.supplier_id = :supplier_id AND o.payment_status = 'PAID'
    ");
    $stmt->execute(['supplier_id' => $supplierId]);
    $totalRevenue = $stmt->fetch()['total'];
    
    // Get total sales count
    $stmt = $db->prepare("
        SELECT COALESCE(SUM(sales_count), 0) as total
        FROM products
        WHERE supplier_id = :supplier_id
    ");
    $stmt->execute(['supplier_id' => $supplierId]);
    $totalSales = $stmt->fetch()['total'];
    
    Response::success([
        'totalProducts' => $totalProducts,
        'activeOrders' => $activeOrders,
        'totalRevenue' => $totalRevenue,
        'totalSales' => $totalSales
    ], 'Analytics retrieved successfully');
    
} catch (Exception $e) {
    Response::error('Failed to retrieve analytics: ' . $e->getMessage(), 500);
}
?>
