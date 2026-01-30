<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // Get all users with their roles
    $stmt = $db->prepare("
        SELECT 
            u.user_id,
            u.email,
            u.role,
            u.status,
            u.created_at,
            c.full_name as customer_name,
            c.phone as customer_phone,
            s.business_name as supplier_name,
            s.contact as supplier_phone,
            s.approval_status as supplier_approval
        FROM users u
        LEFT JOIN customer c ON u.user_id = c.user_id
        LEFT JOIN supplier s ON u.user_id = s.user_id
        ORDER BY u.user_id
    ");
    $stmt->execute();
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format users
    $formattedUsers = array_map(function($user) {
        $name = $user['customer_name'] ?? $user['supplier_name'] ?? 'No name';
        $phone = $user['customer_phone'] ?? $user['supplier_phone'] ?? 'No phone';
        
        return [
            'user_id' => $user['user_id'],
            'email' => $user['email'],
            'name' => $name,
            'phone' => $phone,
            'role' => $user['role'],
            'status' => $user['status'],
            'supplier_approval' => $user['supplier_approval'] ?? 'N/A',
            'created_at' => $user['created_at']
        ];
    }, $users);
    
    // Get admin accounts
    $stmt = $db->prepare("SELECT admin_id, email, name FROM admin");
    $stmt->execute();
    $admins = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'users' => [
            'count' => count($users),
            'list' => $formattedUsers
        ],
        'admins' => [
            'count' => count($admins),
            'list' => $admins
        ],
        'login_info' => [
            'admin' => [
                'email' => 'admin1@styleup.com or admin2@styleup.com',
                'password' => 'Admin@123',
                'note' => 'Admin accounts for admin dashboard'
            ],
            'supplier' => [
                'email' => count($users) > 0 ? $formattedUsers[0]['email'] : 'No suppliers yet',
                'password' => 'Check database or create new supplier',
                'note' => 'Supplier accounts can login to supplier dashboard'
            ],
            'customer' => [
                'note' => 'Customers can register via /register page'
            ]
        ]
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
?>
