<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    $sql = "SELECT * FROM category WHERE is_active = 1 ORDER BY category_name ASC";
    $stmt = $db->query($sql);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success($categories, 'Categories retrieved successfully');
    
} catch (Exception $e) {
    Response::error('Failed to retrieve categories: ' . $e->getMessage(), 500);
}
?>
