<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $userData = $auth->verifyToken(Auth::getAuthorizationHeader());
    
    if (!$userData || $userData['role'] !== 'SUPPLIER' || !$userData['supplier_id']) {
        Response::error('Unauthorized - Supplier access required', 401);
    }
    
    $supplierId = $userData['supplier_id'];
    $db = Database::getInstance()->getConnection();
    
    $stmt = $db->prepare("
        SELECT COUNT(*) as total_products, COALESCE(SUM(sales_count), 0) as total_sales
        FROM products
        WHERE supplier_id = :supplier_id
    ");
    $stmt->execute(['supplier_id' => $supplierId]);
    $products = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Only this supplier's items count, because an order can mix suppliers
    $stmt = $db->prepare("
        SELECT
            COUNT(DISTINCT CASE WHEN oi.status IN ('PENDING', 'PROCESSING', 'SHIPPED') THEN oi.order_id END) as active_orders,
            COALESCE(SUM(CASE WHEN oi.status NOT IN ('CANCELLED', 'REFUNDED') THEN oi.price * oi.quantity ELSE 0 END), 0) as total_revenue
        FROM order_item oi
        INNER JOIN products p ON oi.product_id = p.product_id
        INNER JOIN orders o ON oi.order_id = o.order_id
        WHERE p.supplier_id = :supplier_id AND o.status <> 'UNPAID'
    ");
    $stmt->execute(['supplier_id' => $supplierId]);
    $orders = $stmt->fetch(PDO::FETCH_ASSOC);
    
    Response::success([
        'totalProducts' => (int)$products['total_products'],
        'activeOrders' => (int)$orders['active_orders'],
        'totalRevenue' => (float)$orders['total_revenue'],
        'totalSales' => (int)$products['total_sales']
    ], 'Analytics retrieved successfully');
    
} catch (Exception $e) {
    error_log("Supplier analytics error: " . $e->getMessage());
    Response::serverError('Failed to retrieve analytics');
}
