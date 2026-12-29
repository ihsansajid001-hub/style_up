<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $tokenData = $auth->verifyToken($token);
    
    if (!$tokenData || $tokenData['role'] !== 'CUSTOMER') {
        Response::error('Unauthorized', 401);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $product_id = $input['product_id'] ?? null;
    $quantity = $input['quantity'] ?? 1;
    
    if (!$product_id) {
        Response::error('Product ID is required', 400);
    }
    
    if (filter_var($quantity, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 1000]]) === false) {
        Response::error('Quantity must be between 1 and 1000', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get or create cart
    $sql = "SELECT cart_id FROM cart WHERE customer_id = :customer_id";
    $stmt = $db->prepare($sql);
    $stmt->execute(['customer_id' => $tokenData['customer_id']]);
    $cart = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$cart) {
        $sql = "INSERT INTO cart (customer_id) VALUES (:customer_id)";
        $stmt = $db->prepare($sql);
        $stmt->execute(['customer_id' => $tokenData['customer_id']]);
        $cart_id = $db->lastInsertId();
    } else {
        $cart_id = $cart['cart_id'];
    }
    
    // Add item to cart
    $sql = "INSERT INTO cart_item (cart_id, product_id, quantity) 
            VALUES (:cart_id, :product_id, :quantity)
            ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = cart_item.quantity + EXCLUDED.quantity";
    $stmt = $db->prepare($sql);
    $stmt->execute([
        'cart_id' => $cart_id,
        'product_id' => $product_id,
        'quantity' => $quantity
    ]);
    
    Response::success(null, 'Item added to cart');
    
} catch (Exception $e) {
    error_log("Failed to add to cart: " . $e->getMessage());
    Response::serverError('Failed to add to cart');
}
?>
