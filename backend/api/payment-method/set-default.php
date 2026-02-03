<?php
/**
 * Set Default Payment Method API
 * Sets a payment method as the default for the customer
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
        'message' => 'Server configuration error: PDO MySQL extension not loaded'
    ]);
    exit();
}

require_once '../../config/database.php';
require_once '../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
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
    error_log("Auth error in payment-method/set-default.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Authentication error: ' . $e->getMessage()
    ]);
    exit();
}

// Get request data
$data = json_decode(file_get_contents('php://input'), true);
$payment_method_id = $data['payment_method_id'] ?? null;

if (!$payment_method_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Payment method ID is required']);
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

    // Verify the payment method belongs to this customer
    $stmt = $conn->prepare("
        SELECT payment_method_id 
        FROM payment_method 
        WHERE payment_method_id = :id AND customer_id = :customer_id
    ");
    $stmt->execute([
        'id' => $payment_method_id,
        'customer_id' => $customer_id
    ]);

    if (!$stmt->fetch()) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Payment method not found or access denied']);
        exit();
    }

    // Begin transaction
    $conn->beginTransaction();

    // Unset all defaults for this customer
    $stmt = $conn->prepare("UPDATE payment_method SET is_default = FALSE WHERE customer_id = :customer_id");
    $stmt->execute(['customer_id' => $customer_id]);

    // Set the new default
    $stmt = $conn->prepare("UPDATE payment_method SET is_default = TRUE WHERE payment_method_id = :id");
    $stmt->execute(['id' => $payment_method_id]);

    $conn->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Default payment method updated successfully'
    ]);

} catch (PDOException $e) {
    if (isset($conn)) {
        $conn->rollBack();
    }
    error_log("Set default payment method error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to set default payment method',
        'error' => $e->getMessage()
    ]);
}
