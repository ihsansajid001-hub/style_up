<?php
/**
 * Get All Activity Logs API
 * Admin can view all system activity logs
 */

require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';
require_once __DIR__ . '/../../../includes/ActivityLogger.class.php';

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
    
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 100;
    $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
    $action_type = $_GET['action_type'] ?? null;
    
    $logger = new ActivityLogger();
    $logs = $logger->getAllLogs($limit, $offset);
    
    // Filter by action type if provided
    if ($action_type) {
        $logs = array_filter($logs, function($log) use ($action_type) {
            return stripos($log['action_type'], $action_type) !== false;
        });
        $logs = array_values($logs); // Re-index array
    }
    
    Response::success([
        'logs' => $logs,
        'count' => count($logs),
        'limit' => $limit,
        'offset' => $offset
    ], 'Activity logs retrieved successfully');
    
} catch (Exception $e) {
    error_log("Get activity logs error: " . $e->getMessage());
    Response::error('Failed to retrieve activity logs: ' . $e->getMessage(), 500);
}
