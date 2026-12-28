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
    
    // Get only customers (not suppliers) with their order details
    $query = "
        SELECT 
            u.user_id,
            u.email,
            u.role,
            u.status,
            u.profile_picture,
            u.created_at,
            c.customer_id,
            c.full_name,
            c.phone,
            c.dob_date,
            (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.customer_id) as total_orders,
            (SELECT COALESCE(SUM(total_amount), 0) FROM orders o 
             WHERE o.customer_id = c.customer_id AND o.status = 'DELIVERED') as total_spent
        FROM users u
        INNER JOIN customer c ON u.user_id = c.user_id
        WHERE u.role = 'CUSTOMER'
        ORDER BY u.created_at DESC
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    $customers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format the response
    $formattedCustomers = array_map(function($customer) {
        // Validate profile picture - only return if it's a valid URL or path
        $profilePicture = null;
        if (!empty($customer['profile_picture'])) {
            $pic = $customer['profile_picture'];
            // Only include if it's a valid URL or starts with /uploads/
            if (filter_var($pic, FILTER_VALIDATE_URL) || strpos($pic, '/uploads/') === 0) {
                $profilePicture = $pic;
            }
        }
        
        return [
            'id' => $customer['user_id'],
            'customerId' => $customer['customer_id'],
            'name' => $customer['full_name'] ?? 'Unknown',
            'email' => $customer['email'],
            'phone' => $customer['phone'] ?? null,
            'dob' => $customer['dob_date'] ?? null,
            'accountType' => 'customer',
            'status' => strtolower($customer['status']),
            'joinedAt' => date('Y-m-d', strtotime($customer['created_at'])),
            'profilePicture' => $profilePicture,
            'totalOrders' => (int)$customer['total_orders'],
            'totalSpent' => (float)$customer['total_spent']
        ];
    }, $customers);
    
    Response::success($formattedCustomers, 'Customers retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve users: " . $e->getMessage());
    Response::serverError('Failed to retrieve users');
}
?>
