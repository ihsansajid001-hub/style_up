<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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
    
    $db = Database::getInstance()->getConnection();
    
    $trashItems = [];
    
    // Get deleted products
    $productSql = "SELECT 
        t.trash_id,
        t.product_id as item_id,
        'product' as item_type,
        p.product_name as name,
        c.category_name as category,
        t.delete_date,
        a.email as deleted_by_email
    FROM trash t
    LEFT JOIN products p ON t.product_id = p.product_id
    LEFT JOIN category c ON p.category_id = c.category_id
    LEFT JOIN admin a ON t.deleted_by = a.admin_id
    WHERE t.product_id IS NOT NULL AND t.restore_date IS NULL
    ORDER BY t.delete_date DESC";
    
    $stmt = $db->query($productSql);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $trashItems = array_merge($trashItems, $products);
    
    // Get deleted users/customers
    $userSql = "SELECT 
        t.trash_id,
        t.user_id as item_id,
        'user' as item_type,
        c.full_name as name,
        c.email,
        u.role as category,
        t.delete_date,
        a.email as deleted_by_email
    FROM trash t
    LEFT JOIN users u ON t.user_id = u.user_id
    LEFT JOIN customer c ON u.user_id = c.user_id
    LEFT JOIN admin a ON t.deleted_by = a.admin_id
    WHERE t.user_id IS NOT NULL AND t.restore_date IS NULL AND u.role = 'CUSTOMER'
    ORDER BY t.delete_date DESC";
    
    $stmt = $db->query($userSql);
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $trashItems = array_merge($trashItems, $users);
    
    // Get deleted suppliers
    $supplierSql = "SELECT 
        t.trash_id,
        s.supplier_id as item_id,
        'supplier' as item_type,
        s.business_name as name,
        u.email,
        'Supplier' as category,
        t.delete_date,
        a.email as deleted_by_email
    FROM trash t
    LEFT JOIN users u ON t.user_id = u.user_id
    LEFT JOIN supplier s ON u.user_id = s.user_id
    LEFT JOIN admin a ON t.deleted_by = a.admin_id
    WHERE t.user_id IS NOT NULL AND t.restore_date IS NULL AND u.role = 'SUPPLIER'
    ORDER BY t.delete_date DESC";
    
    $stmt = $db->query($supplierSql);
    $suppliers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $trashItems = array_merge($trashItems, $suppliers);
    
    // Get deleted orders
    $orderSql = "SELECT 
        t.trash_id,
        t.order_id as item_id,
        'order' as item_type,
        o.order_number as name,
        CONCAT('Total: $', o.total_amount) as category,
        t.delete_date,
        a.email as deleted_by_email
    FROM trash t
    LEFT JOIN orders o ON t.order_id = o.order_id
    LEFT JOIN admin a ON t.deleted_by = a.admin_id
    WHERE t.order_id IS NOT NULL AND t.restore_date IS NULL
    ORDER BY t.delete_date DESC";
    
    $stmt = $db->query($orderSql);
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $trashItems = array_merge($trashItems, $orders);
    
    // Get deleted categories
    $categorySql = "SELECT 
        t.trash_id,
        t.category_id as item_id,
        'category' as item_type,
        c.category_name as name,
        'Category' as category,
        t.delete_date,
        a.email as deleted_by_email
    FROM trash t
    LEFT JOIN category c ON t.category_id = c.category_id
    LEFT JOIN admin a ON t.deleted_by = a.admin_id
    WHERE t.category_id IS NOT NULL AND t.restore_date IS NULL
    ORDER BY t.delete_date DESC";
    
    $stmt = $db->query($categorySql);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $trashItems = array_merge($trashItems, $categories);
    
    // Format response
    $formattedItems = array_map(function($item) {
        return [
            'id' => $item['trash_id'],
            'itemId' => $item['item_id'],
            'type' => $item['item_type'],
            'name' => $item['name'] ?? 'Unknown',
            'email' => $item['email'] ?? null,
            'category' => $item['category'] ?? null,
            'deletedAt' => date('Y-m-d H:i:s', strtotime($item['delete_date'])),
            // Only suppliers can delete without an admin, and only their own products
            'deletedBy' => $item['deleted_by_email'] ?? ($item['item_type'] === 'product' ? 'Supplier' : 'Admin')
        ];
    }, $trashItems);
    
    Response::success($formattedItems, 'Trash items retrieved successfully');
    
} catch (Exception $e) {
    error_log("Failed to retrieve trash items: " . $e->getMessage());
    Response::serverError('Failed to retrieve trash items');
}
?>
