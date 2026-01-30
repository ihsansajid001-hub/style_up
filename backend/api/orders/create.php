<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // Get and verify token
    $headers = getallheaders();
    $token = isset($headers['Authorization']) ? str_replace('Bearer ', '', $headers['Authorization']) : null;
    
    if (!$token) {
        Response::error('Authorization token required', 401);
    }
    
    $auth = new Auth();
    $payload = $auth->verifyToken($token);
    
    if (!$payload) {
        Response::error('Invalid or expired token', 401);
    }
    
    $user_id = $payload['user_id'];
    
    // Get input data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (empty($input['items']) || !is_array($input['items'])) {
        Response::error('Order items are required', 400);
    }
    
    if (empty($input['address_id'])) {
        Response::error('Shipping address is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    // Calculate total
    $total_amount = 0;
    foreach ($input['items'] as $item) {
        $total_amount += $item['price'] * $item['quantity'];
    }
    
    // Generate order number
    $order_number = 'ORD-' . date('Ymd') . '-' . strtoupper(substr(md5(uniqid()), 0, 6));
    
    // Prepare shipping address JSON
    $shipping_address = json_encode([
        'address_id' => $input['address_id']
    ]);
    
    // Insert order
    $sql = "INSERT INTO orders (order_number, user_id, status, payment_status, payment_method, subtotal, total, shipping_address, created_at) 
            VALUES (:order_number, :user_id, 'PENDING', 'PENDING', :payment_method, :subtotal, :total, :shipping_address, NOW())";
    
    $stmt = $db->prepare($sql);
    $payment_method = $input['payment_method'] ?? 'Cash on Delivery';
    
    $stmt->bindParam(':order_number', $order_number);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':payment_method', $payment_method);
    $stmt->bindParam(':subtotal', $total_amount);
    $stmt->bindParam(':total', $total_amount);
    $stmt->bindParam(':shipping_address', $shipping_address);
    $stmt->execute();
    
    $order_id = $db->lastInsertId();
    
    // Insert order items
    $sql = "INSERT INTO order_items (order_id, product_id, supplier_id, product_name, quantity, price, subtotal) 
            VALUES (:order_id, :product_id, :supplier_id, :product_name, :quantity, :price, :subtotal)";
    $stmt = $db->prepare($sql);
    
    foreach ($input['items'] as $item) {
        // Get product details
        $getProduct = $db->prepare("SELECT name, supplier_id FROM products WHERE id = :product_id");
        $getProduct->bindParam(':product_id', $item['product_id']);
        $getProduct->execute();
        $product = $getProduct->fetch(PDO::FETCH_ASSOC);
        
        if (!$product) {
            continue;
        }
        
        $subtotal = $item['price'] * $item['quantity'];
        
        $stmt->bindParam(':order_id', $order_id);
        $stmt->bindParam(':product_id', $item['product_id']);
        $stmt->bindParam(':supplier_id', $product['supplier_id']);
        $stmt->bindParam(':product_name', $product['name']);
        $stmt->bindParam(':quantity', $item['quantity']);
        $stmt->bindParam(':price', $item['price']);
        $stmt->bindParam(':subtotal', $subtotal);
        $stmt->execute();
        
        // Update product stock
        $updateStock = $db->prepare("UPDATE products SET stock = stock - :quantity WHERE id = :product_id");
        $updateStock->bindParam(':quantity', $item['quantity']);
        $updateStock->bindParam(':product_id', $item['product_id']);
        $updateStock->execute();
        
        // Get supplier user_id for notification
        $getSupplier = $db->prepare("SELECT user_id FROM suppliers WHERE id = :supplier_id");
        $getSupplier->bindParam(':supplier_id', $product['supplier_id']);
        $getSupplier->execute();
        $supplier = $getSupplier->fetch(PDO::FETCH_ASSOC);
        
        if ($supplier) {
            // Create notification for supplier
            $notifSql = "INSERT INTO notifications (user_id, order_id, product_id, notification_type, message, is_read, created_at) 
                         VALUES (:user_id, :order_id, :product_id, 'NEW_ORDER', :message, FALSE, NOW())";
            $notifStmt = $db->prepare($notifSql);
            $message = "New order #{$order_number} for your product";
            $notifStmt->bindParam(':user_id', $supplier['user_id']);
            $notifStmt->bindParam(':order_id', $order_id);
            $notifStmt->bindParam(':product_id', $item['product_id']);
            $notifStmt->bindParam(':message', $message);
            $notifStmt->execute();
        }
    }
    
    // Clear cart items
    $clearCart = $db->prepare("DELETE FROM cart_items WHERE user_id = :user_id");
    $clearCart->bindParam(':user_id', $user_id);
    $clearCart->execute();
    
    // Create notification for customer
    $notifSql = "INSERT INTO notifications (user_id, order_id, notification_type, message, is_read, created_at) 
                 VALUES (:user_id, :order_id, 'ORDER_PLACED', :message, FALSE, NOW())";
    $notifStmt = $db->prepare($notifSql);
    $message = "Your order #{$order_number} has been placed successfully";
    $notifStmt->bindParam(':user_id', $user_id);
    $notifStmt->bindParam(':order_id', $order_id);
    $notifStmt->bindParam(':message', $message);
    $notifStmt->execute();
    
    $db->commit();
    
    Response::success([
        'order_id' => $order_id,
        'order_number' => $order_number,
        'total_amount' => $total_amount,
        'status' => 'PENDING'
    ], 'Order placed successfully');
    
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Create order error: " . $e->getMessage());
    Response::error('Failed to create order: ' . $e->getMessage(), 500);
}
?>
