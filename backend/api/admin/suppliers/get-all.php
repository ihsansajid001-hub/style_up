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
    
    // Get all suppliers with their user info and product count
    $query = "
        SELECT 
            s.supplier_id,
            s.business_name,
            s.contact,
            s.approval_status,
            s.total_products,
            s.total_earnings,
            s.approval_date,
            s.profile_picture,
            u.user_id,
            u.email,
            u.status,
            u.created_at,
            (SELECT COUNT(*) FROM products p WHERE p.supplier_id = s.supplier_id) as product_count
        FROM supplier s
        INNER JOIN users u ON s.user_id = u.user_id
        WHERE u.role = 'SUPPLIER'
        ORDER BY s.supplier_id DESC
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    $suppliers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format the response
    $formattedSuppliers = array_map(function($supplier) {
        return [
            'id' => $supplier['supplier_id'],
            'userId' => $supplier['user_id'],
            'name' => $supplier['business_name'],
            'email' => $supplier['email'],
            'phone' => $supplier['contact'],
            'status' => strtolower($supplier['status']),
            'approvalStatus' => strtolower($supplier['approval_status']),
            'totalProducts' => (int)$supplier['product_count'],
            'totalEarnings' => (float)$supplier['total_earnings'],
            'joinedAt' => date('Y-m-d', strtotime($supplier['created_at'])),
            'approvedAt' => $supplier['approval_date'] ? date('Y-m-d', strtotime($supplier['approval_date'])) : null,
            'profilePicture' => $supplier['profile_picture']
        ];
    }, $suppliers);
    
    Response::success($formattedSuppliers, 'Suppliers retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve suppliers: " . $e->getMessage());
    Response::serverError('Failed to retrieve suppliers');
}
?>
