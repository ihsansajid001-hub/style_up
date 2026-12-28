<?php
/**
 * Get Admin Notifications API
 * Admin can view their notifications
 */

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
    
    $admin_id = $tokenData['admin_id'];
    
    $db = Database::getInstance()->getConnection();
    
    // Get admin's user_id (admins also have entries in users table for notifications)
    // OR we can query notifications where notification_type is admin-specific
    
    // Get all admin-related notifications
    $sql = "SELECT 
                n.notification_id,
                n.notification_type,
                n.title,
                n.message,
                n.is_read,
                n.created_at,
                n.order_id,
                n.product_id,
                n.user_id,
                o.order_number,
                p.product_name,
                u.email as user_email,
                c.full_name as customer_name,
                s.business_name as supplier_name
            FROM notifications n
            LEFT JOIN orders o ON n.order_id = o.order_id
            LEFT JOIN products p ON n.product_id = p.product_id
            LEFT JOIN users u ON n.user_id = u.user_id
            LEFT JOIN customer c ON u.user_id = c.user_id
            LEFT JOIN supplier s ON u.user_id = s.user_id
            WHERE n.notification_type IN (
                'NEW_USER_REGISTRATION',
                'NEW_SUPPLIER_SIGNUP',
                'NEW_PRODUCT_SUBMISSION',
                'PRODUCT_PENDING_APPROVAL',
                'SUPPLIER_PENDING_APPROVAL',
                'SYSTEM_NOTIFICATION',
                'ADMIN_NOTIFICATION'
            )
            OR n.user_id IS NULL
            ORDER BY n.created_at DESC
            LIMIT 100";
    
    $stmt = $db->prepare($sql);
    $stmt->execute();
    
    $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get unread count
    $countSql = "SELECT COUNT(*) as unread_count 
                 FROM notifications 
                 WHERE is_read = FALSE 
                 AND (notification_type IN (
                     'NEW_USER_REGISTRATION',
                     'NEW_SUPPLIER_SIGNUP',
                     'NEW_PRODUCT_SUBMISSION',
                     'PRODUCT_PENDING_APPROVAL',
                     'SUPPLIER_PENDING_APPROVAL',
                     'SYSTEM_NOTIFICATION',
                     'ADMIN_NOTIFICATION'
                 ) OR user_id IS NULL)";
    
    $countStmt = $db->prepare($countSql);
    $countStmt->execute();
    $count = $countStmt->fetch(PDO::FETCH_ASSOC);
    
    Response::success([
        'notifications' => $notifications,
        'unread_count' => $count['unread_count']
    ], 'Admin notifications retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get admin notifications error: " . $e->getMessage());
    Response::serverError('Failed to retrieve notifications');
}
