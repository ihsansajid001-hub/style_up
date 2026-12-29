<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    if (!(new Auth())->verifyAdmin()) {
        Response::unauthorized('Admin access required');
    }
    
    $productId = $_GET['product_id'] ?? null;
    if (!$productId) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    $stmt = $db->prepare("
        SELECT p.*, c.category_name, s.business_name, s.contact, u.email as supplier_email,
               (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as primary_image
        FROM products p
        LEFT JOIN category c ON p.category_id = c.category_id
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        LEFT JOIN users u ON s.user_id = u.user_id
        WHERE p.product_id = :product_id
    ");
    $stmt->execute(['product_id' => $productId]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$product) {
        Response::notFound('Product not found');
    }
    
    $stmt = $db->prepare("
        SELECT oi.status, COUNT(DISTINCT oi.order_id) as orders, SUM(oi.quantity) as quantity, SUM(oi.quantity * oi.price) as revenue
        FROM order_item oi
        INNER JOIN orders o ON oi.order_id = o.order_id
        WHERE oi.product_id = :product_id AND o.status <> 'UNPAID'
        GROUP BY oi.status
    ");
    $stmt->execute(['product_id' => $productId]);
    
    $orders = array_fill_keys(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'], 0);
    $revenue = $orders;
    $sold = 0;
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $status = strtolower($row['status']);
        $orders[$status] = (int)$row['orders'];
        $revenue[$status] = (float)$row['revenue'];
        $sold += in_array($status, ['cancelled', 'refunded'], true) ? 0 : (int)$row['quantity'];
    }
    $closed = $revenue['cancelled'] + $revenue['refunded'];
    
    $stmt = $db->prepare("
        SELECT o.order_id, o.order_date, oi.status, o.total_amount, oi.quantity, oi.price, o.contact_name as full_name, o.contact_email as email
        FROM order_item oi
        INNER JOIN orders o ON oi.order_id = o.order_id
        WHERE oi.product_id = :product_id AND o.status <> 'UNPAID'
        ORDER BY o.order_date DESC
        LIMIT 10
    ");
    $stmt->execute(['product_id' => $productId]);
    
    Response::success([
        'product' => [
            'id' => $product['product_id'],
            'name' => $product['product_name'],
            'price' => (float)$product['price'],
            'currentStock' => (int)$product['stock_quantity'],
            'initialStock' => (int)$product['stock_quantity'] + $sold,
            'description' => $product['description'],
            'status' => strtolower($product['status']),
            'approvalStatus' => strtolower($product['approval_status']),
            'category' => $product['category_name'],
            'color' => $product['color'],
            'size' => $product['size'],
            'image' => $product['primary_image'],
            'createdAt' => $product['created_at']
        ],
        'supplier' => [
            'id' => $product['supplier_id'],
            'name' => $product['business_name'],
            'email' => $product['supplier_email'],
            'phone' => $product['contact']
        ],
        'sales' => [
            'totalOrders' => array_sum($orders),
            'totalQuantitySold' => $sold,
            'totalRevenue' => array_sum($revenue) - $closed,
            'completedRevenue' => $revenue['delivered'],
            'pendingRevenue' => $revenue['pending'],
            'cancelledRevenue' => $closed
        ],
        'orders' => $orders + ['completed' => $orders['delivered']],
        'recentOrders' => array_map(function ($order) {
            return [
                'orderId' => $order['order_id'],
                'orderDate' => $order['order_date'],
                'status' => strtolower($order['status']),
                'quantity' => (int)$order['quantity'],
                'price' => (float)$order['price'],
                'totalAmount' => (float)$order['total_amount'],
                'customer' => ['name' => $order['full_name'], 'email' => $order['email']]
            ];
        }, $stmt->fetchAll(PDO::FETCH_ASSOC))
    ], 'Product analytics retrieved successfully');
    
} catch (Exception $e) {
    error_log("Product analytics error: " . $e->getMessage());
    Response::serverError('Failed to retrieve product analytics');
}
