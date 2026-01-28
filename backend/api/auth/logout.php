<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../includes/Response.class.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // In a JWT-based system, logout is handled client-side by removing the token
    // This endpoint is here for consistency and future session management
    
    Response::success([], 'Logout successful');
    
} catch (Exception $e) {
    error_log("Logout API error: " . $e->getMessage());
    Response::serverError('Logout failed');
}
?>
