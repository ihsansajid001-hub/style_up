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
    
    $db = Database::getInstance()->getConnection();
    
    // Get all users with their customer/supplier details
    $query = "
        SELECT 
            u.user_id,
            u.email,
            u.role,
            u.status,
            u.profile_picture,
            u.created_at,
            c.full_name as customer_name,
            c.phone as customer_phone,
            c.dob_date,
            s.business_name as supplier_name,
            s.contact as supplier_phone,
            s.approval_status as supplier_approval,
            s.total_products,
            s.total_earnings,
            (SELECT COUNT(*) FROM orders o 
             JOIN customer cu ON o.customer_id = cu.customer_id 
             WHERE cu.user_id = u.user_id) as total_orders,
            (SELECT COALESCE(SUM(total_amount), 0) FROM orders o 
             JOIN customer cu ON o.customer_id = cu.customer_id 
             WHERE cu.user_id = u.user_id AND o.status = 'DELIVERED') as total_spent
        FROM users u
        LEFT JOIN customer c ON u.user_id = c.user_id
        LEFT JOIN supplier s ON u.user_id = s.user_id
        ORDER BY u.created_at DESC
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format the response
    $formattedUsers = array_map(function($user) {
        return [
            'id' => $user['user_id'],
            'name' => $user['customer_name'] ?? $user['supplier_name'] ?? 'Unknown',
            'email' => $user['email'],
            'phone' => $user['customer_phone'] ?? $user['supplier_phone'] ?? null,
            'accountType' => strtolower($user['role']),
            'status' => strtolower($user['status']),
            'joinedAt' => date('Y-m-d', strtotime($user['created_at'])),
            'profilePicture' => $user['profile_picture'],
            'totalOrders' => (int)$user['total_orders'],
            'totalSpent' => (float)$user['total_spent'],
            'supplierApproval' => $user['supplier_approval'] ?? null,
            'totalProducts' => $user['total_products'] ?? null,
            'totalEarnings' => $user['total_earnings'] ?? null
        ];
    }, $users);
    
    Response::success($formattedUsers, 'Users retrieved successfully');
    
} catch (Exception $e) {
    Response::error('Failed to retrieve users: ' . $e->getMessage(), 500);
}
?>
