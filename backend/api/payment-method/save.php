<?php
/**
 * Save Payment Method API
 * Saves customer's payment method for future use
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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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
    error_log("Auth error in payment-method/save.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Authentication error: ' . $e->getMessage()
    ]);
    exit();
}

// Get request data
$data = json_decode(file_get_contents('php://input'), true);

// Validate required fields
if (!isset($data['payment_type']) || !isset($data['card_holder_name'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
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

    // If this is set as default, unset other defaults
    if (isset($data['is_default']) && $data['is_default']) {
        $stmt = $conn->prepare("UPDATE payment_method SET is_default = FALSE WHERE customer_id = :customer_id");
        $stmt->execute(['customer_id' => $customer_id]);
    }

    // Validate payment type
    $valid_types = ['CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL', 'CASH_ON_DELIVERY'];
    if (!in_array($data['payment_type'], $valid_types)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid payment type']);
        exit();
    }

    // Insert payment method
    $stmt = $conn->prepare("
        INSERT INTO payment_method 
        (payment_type, card_holder_name, card_last_four, expiry_date, is_default, customer_id)
        VALUES 
        (:payment_type, :card_holder_name, :card_last_four, :expiry_date, :is_default, :customer_id)
    ");

    $stmt->execute([
        'payment_type' => $data['payment_type'],
        'card_holder_name' => $data['card_holder_name'],
        'card_last_four' => $data['card_last_four'] ?? null,
        'expiry_date' => $data['expiry_date'] ?? null,
        'is_default' => $data['is_default'] ?? false,
        'customer_id' => $customer_id
    ]);

    $payment_method_id = $conn->lastInsertId();

    // Get the created payment method
    $stmt = $conn->prepare("SELECT * FROM payment_method WHERE payment_method_id = :id");
    $stmt->execute(['id' => $payment_method_id]);
    $payment_method = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Payment method saved successfully',
        'data' => $payment_method
    ]);

} catch (PDOException $e) {
    error_log("Payment method save error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to save payment method',
        'error' => $e->getMessage()
    ]);
}
