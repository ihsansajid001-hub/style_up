<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/Response.class.php';

// Only allow GET requests
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

// Verify admin authentication
$auth = new Auth();
$admin = $auth->verifyAdmin();

if (!$admin) {
    Response::error('Unauthorized', 401);
}

try {
    $db = Database::getInstance()->getConnection();
    
    if (!$db) {
        throw new Exception("Database connection failed");
    }
    
    // Get total customers (role = 'customer')
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM users WHERE role = 'customer'");
    $stmt->execute();
    $totalCustomers = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Get total suppliers (role = 'supplier')
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM users WHERE role = 'supplier'");
    $stmt->execute();
    $totalSuppliers = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Get total products (approved only)
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM products WHERE approval_status = 'approved'");
    $stmt->execute();
    $totalProducts = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Get total orders
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM orders");
    $stmt->execute();
    $totalOrders = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Get total revenue (orders that were not cancelled or refunded)
    $stmt = $db->prepare("
        SELECT COALESCE(SUM(total_amount), 0) as revenue 
        FROM orders 
        WHERE status NOT IN ('CANCELLED', 'REFUNDED')
    ");
    $stmt->execute();
    $totalRevenue = (float)$stmt->fetch(PDO::FETCH_ASSOC)['revenue'];
    
    // Calculate monthly growth (compare current month to last month)
    $stmt = $db->prepare("
        SELECT 
            COALESCE(SUM(CASE WHEN MONTH(created_at) = MONTH(CURRENT_DATE()) AND YEAR(created_at) = YEAR(CURRENT_DATE()) THEN total_amount ELSE 0 END), 0) as current_month,
            COALESCE(SUM(CASE WHEN MONTH(created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) AND YEAR(created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN total_amount ELSE 0 END), 0) as last_month
        FROM orders 
        WHERE status NOT IN ('CANCELLED', 'REFUNDED')
    ");
    $stmt->execute();
    $monthlyData = $stmt->fetch(PDO::FETCH_ASSOC);
    
    $currentMonth = (float)$monthlyData['current_month'];
    $lastMonth = (float)$monthlyData['last_month'];
    $monthlyGrowth = 0;
    
    if ($lastMonth > 0) {
        $monthlyGrowth = (($currentMonth - $lastMonth) / $lastMonth) * 100;
    } elseif ($currentMonth > 0) {
        $monthlyGrowth = 100; // If no sales last month but sales this month, 100% growth
    }
    
    // Get recent customers (last 5)
    $stmt = $db->prepare("
        SELECT 
            user_id as id,
            email as name,
            email,
            role as accountType,
            status,
            created_at as joinedAt
        FROM users 
        WHERE role = 'customer'
        ORDER BY created_at DESC 
        LIMIT 5
    ");
    $stmt->execute();
    $recentCustomers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get recent orders (last 5)
    $stmt = $db->prepare("
        SELECT 
            o.order_id as id,
            o.order_number,
            c.full_name as customer,
            o.total_amount as amount,
            o.status,
            o.created_at as date
        FROM orders o
        LEFT JOIN customer c ON o.customer_id = c.customer_id
        ORDER BY o.created_at DESC 
        LIMIT 5
    ");
    $stmt->execute();
    $recentOrders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get pending approvals count
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM products WHERE approval_status = 'pending'");
    $stmt->execute();
    $pendingApprovals = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Get unread notifications count (check if table exists first)
    try {
        $stmt = $db->prepare("SELECT COUNT(*) as total FROM notifications WHERE user_id IS NULL AND is_read = 0");
        $stmt->execute();
        $unreadNotifications = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
    } catch (Exception $e) {
        // Notifications table might not exist
        $unreadNotifications = 0;
    }
    
    Response::success([
        'stats' => [
            'totalCustomers' => $totalCustomers,
            'totalSuppliers' => $totalSuppliers,
            'totalProducts' => $totalProducts,
            'totalOrders' => $totalOrders,
            'totalRevenue' => $totalRevenue,
            'monthlyGrowth' => round($monthlyGrowth, 1),
            'pendingApprovals' => $pendingApprovals,
            'unreadNotifications' => $unreadNotifications
        ],
        'recentCustomers' => $recentCustomers,
        'recentOrders' => $recentOrders
    ]);
    
} catch (Exception $e) {
    error_log("Dashboard stats error: " . $e->getMessage());
    Response::error('Failed to fetch dashboard statistics: ' . $e->getMessage(), 500);
}
