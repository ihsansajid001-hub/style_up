<?php
/**
 * Get All Payment Methods API
 * Retrieves all saved payment methods for the authenticated customer
 */

// Suppress PHP errors to prevent HTML output before JSON
error_reporting(0);
ini_set('display_errors', 0);

// CORS headers are set in .htaccess - don't duplicate them here
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Check if PDO MySQL extension is loaded
if (!extension_loaded('pdo_mysql')) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server configuration error: PDO MySQL extension not loaded. Please enable it in php.ini'
    ]);
    exit();
}

require_once '../../config/database.php';
require_once '../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

// Verify authentication
try {
    $auth = new Auth();
    $user = $auth->validateToken();

    if (!$user) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized - Please login again']);
        exit();
    }
} catch (Exception $e) {
    error_log("Auth error in payment-method/get-all.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Authentication error: ' . $e->getMessage()
    ]);
    exit();
}

try {
    $db = Database::getInstance();
    $conn = $db->getConnection();

    // Get customer_id from user_id
    $stmt = $conn->prepare("SELECT customer_id FROM customer WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $user['user_id']]);
    $customer = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$customer) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Customer not found']);
        exit();
    }

    $customer_id = $customer['customer_id'];

    // Get all payment methods for this customer
    $stmt = $conn->prepare("
        SELECT 
            payment_method_id,
            payment_type,
            card_holder_name,
            card_last_four,
            expiry_date,
            is_default,
            created_at,
            updated_at
        FROM payment_method 
        WHERE customer_id = :customer_id
        ORDER BY is_default DESC, created_at DESC
    ");

    $stmt->execute(['customer_id' => $customer_id]);
    $payment_methods = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'data' => $payment_methods,
        'count' => count($payment_methods)
    ]);

} catch (PDOException $e) {
    error_log("Get payment methods error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to retrieve payment methods',
        'error' => $e->getMessage()
    ]);
}
