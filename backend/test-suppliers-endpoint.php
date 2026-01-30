<?php
// Test the suppliers endpoint
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/Response.class.php';

try {
    $db = Database::getInstance()->getConnection();
    
    // Test query
    $query = "SELECT COUNT(*) as count FROM supplier";
    $stmt = $db->query($query);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    Response::success([
        'message' => 'Suppliers endpoint is working!',
        'supplier_count' => $result['count'],
        'cors_enabled' => true
    ], 'Test successful');
    
} catch (Exception $e) {
    Response::error('Test failed: ' . $e->getMessage(), 500);
}
?>
