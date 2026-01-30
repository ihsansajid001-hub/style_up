<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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
    
    $productId = $_GET['product_id'] ?? null;
    
    if (!$productId) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get product details with supplier info
    $productQuery = "
        SELECT 
            p.product_id,
            p.product_name,
            p.price,
            p.stock_quantity,
            p.description,
            p.status,
            p.approval_status,
            p.sales_count,
            p.color,
            p.size,
            p.created_at,
            c.category_name,
            s.supplier_id,
            s.business_name as supplier_name,
            u.email as supplier_email,
            u.phone as supplier_phone,
            (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as primary_image
        FROM products p
        LEFT JOIN category c ON p.category_id = c.category_id
        LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
        LEFT JOIN user u ON s.user_id = u.user_id
        WHERE p.product_id = :product_id
    ";
    
    $stmt = $db->prepare($productQuery);
    $stmt->bindParam(':product_id', $productId);
    $stmt->execute();
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$product) {
        Response::error('Product not found', 404);
    }
    
    // Get order statistics for this product
    $orderStatsQuery = "
        SELECT 
            COUNT(DISTINCT o.order_id) as total_orders,
            SUM(oi.quantity) as total_quantity_sold,
            SUM(oi.quantity * oi.price) as total_revenue,
            SUM(CASE WHEN o.order_status = 'pending' THEN 1 ELSE 0 END) as pending_orders,
            SUM(CASE WHEN o.order_status = 'processing' THEN 1 ELSE 0 END) as processing_orders,
            SUM(CASE WHEN o.order_status = 'shipped' THEN 1 ELSE 0 END) as shipped_orders,
            SUM(CASE WHEN o.order_status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
            SUM(CASE WHEN o.order_status = 'completed' THEN 1 ELSE 0 END) as completed_orders,
            SUM(CASE WHEN o.order_status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_orders,
            SUM(CASE WHEN o.order_status = 'pending' THEN oi.quantity * oi.price ELSE 0 END) as pending_revenue,
            SUM(CASE WHEN o.order_status = 'completed' THEN oi.quantity * oi.price ELSE 0 END) as completed_revenue,
            SUM(CASE WHEN o.order_status = 'cancelled' THEN oi.quantity * oi.price ELSE 0 END) as cancelled_revenue
        FROM order_item oi
        INNER JOIN `order` o ON oi.order_id = o.order_id
        WHERE oi.product_id = :product_id
    ";
    
    $stmt = $db->prepare($orderStatsQuery);
    $stmt->bindParam(':product_id', $productId);
    $stmt->execute();
    $orderStats = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Get recent orders for this product
    $recentOrdersQuery = "
        SELECT 
            o.order_id,
            o.order_date,
            o.order_status,
            o.total_amount,
            oi.quantity,
            oi.price,
            u.first_name,
            u.last_name,
            u.email
        FROM order_item oi
        INNER JOIN `order` o ON oi.order_id = o.order_id
        INNER JOIN user u ON o.user_id = u.user_id
        WHERE oi.product_id = :product_id
        ORDER BY o.order_date DESC
        LIMIT 10
    ";
    
    $stmt = $db->prepare($recentOrdersQuery);
    $stmt->bindParam(':product_id', $productId);
    $stmt->execute();
    $recentOrders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Calculate initial stock (current stock + sold quantity)
    $initialStock = (int)$product['stock_quantity'] + (int)($orderStats['total_quantity_sold'] ?? 0);
    
    // Format response
    $analytics = [
        'product' => [
            'id' => $product['product_id'],
            'name' => $product['product_name'],
            'price' => (float)$product['price'],
            'currentStock' => (int)$product['stock_quantity'],
            'initialStock' => $initialStock,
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
            'name' => $product['supplier_name'],
            'email' => $product['supplier_email'],
            'phone' => $product['supplier_phone']
        ],
        'sales' => [
            'totalOrders' => (int)($orderStats['total_orders'] ?? 0),
            'totalQuantitySold' => (int)($orderStats['total_quantity_sold'] ?? 0),
            'totalRevenue' => (float)($orderStats['total_revenue'] ?? 0),
            'completedRevenue' => (float)($orderStats['completed_revenue'] ?? 0),
            'pendingRevenue' => (float)($orderStats['pending_revenue'] ?? 0),
            'cancelledRevenue' => (float)($orderStats['cancelled_revenue'] ?? 0)
        ],
        'orders' => [
            'pending' => (int)($orderStats['pending_orders'] ?? 0),
            'processing' => (int)($orderStats['processing_orders'] ?? 0),
            'shipped' => (int)($orderStats['shipped_orders'] ?? 0),
            'delivered' => (int)($orderStats['delivered_orders'] ?? 0),
            'completed' => (int)($orderStats['completed_orders'] ?? 0),
            'cancelled' => (int)($orderStats['cancelled_orders'] ?? 0)
        ],
        'recentOrders' => array_map(function($order) {
            return [
                'orderId' => $order['order_id'],
                'orderDate' => $order['order_date'],
                'status' => strtolower($order['order_status']),
                'quantity' => (int)$order['quantity'],
                'price' => (float)$order['price'],
                'totalAmount' => (float)$order['total_amount'],
                'customer' => [
                    'name' => $order['first_name'] . ' ' . $order['last_name'],
                    'email' => $order['email']
                ]
            ];
        }, $recentOrders)
    ];
    
    Response::success($analytics, 'Product analytics retrieved successfully');
    
} catch (Exception $e) {
    Response::error('Failed to retrieve product analytics: ' . $e->getMessage(), 500);
}
?>
