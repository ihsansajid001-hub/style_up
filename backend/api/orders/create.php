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
    
    $db = Database::getInstance()->getConnection();
    
    // Get customer_id from user_id
    $customerSql = "SELECT customer_id FROM customer WHERE user_id = :user_id";
    $customerStmt = $db->prepare($customerSql);
    $customerStmt->bindParam(':user_id', $user_id);
    $customerStmt->execute();
    $customer = $customerStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$customer) {
        Response::error('Customer profile not found', 404);
    }
    
    $customer_id = $customer['customer_id'];
    
    // Start transaction
    $db->beginTransaction();
    
    // Handle address - either use existing or create new one
    $address_id = null;
    
    if (!empty($input['address_id']) && is_numeric($input['address_id'])) {
        // Use existing address
        $address_id = $input['address_id'];
    } else if (!empty($input['address'])) {
        // Create new address from provided data
        $addr = $input['address'];
        $addressSql = "INSERT INTO address (user_id, address_line, city, state, postal_code, country, is_default) 
                       VALUES (:user_id, :address_line, :city, :state, :postal_code, :country, 0)";
        $addressStmt = $db->prepare($addressSql);
        $addressStmt->bindParam(':user_id', $user_id);
        $addressStmt->bindParam(':address_line', $addr['address_line'] ?? '');
        $addressStmt->bindParam(':city', $addr['city'] ?? '');
        $addressStmt->bindParam(':state', $addr['state'] ?? '');
        $addressStmt->bindParam(':postal_code', $addr['postal_code'] ?? '');
        $addressStmt->bindParam(':country', $addr['country'] ?? 'USA');
        $addressStmt->execute();
        $address_id = $db->lastInsertId();
    } else {
        // Try to get default address
        $defaultAddrSql = "SELECT address_id FROM address WHERE user_id = :user_id AND is_default = 1 LIMIT 1";
        $defaultAddrStmt = $db->prepare($defaultAddrSql);
        $defaultAddrStmt->bindParam(':user_id', $user_id);
        $defaultAddrStmt->execute();
        $defaultAddr = $defaultAddrStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($defaultAddr) {
            $address_id = $defaultAddr['address_id'];
        } else {
            // Create a default address
            $addressSql = "INSERT INTO address (user_id, address_line, city, state, postal_code, country, is_default) 
                           VALUES (:user_id, 'Default Address', 'City', 'State', '00000', 'USA', 1)";
            $addressStmt = $db->prepare($addressSql);
            $addressStmt->bindParam(':user_id', $user_id);
            $addressStmt->execute();
            $address_id = $db->lastInsertId();
        }
    }
    
    // Calculate total
    $total_amount = 0;
    foreach ($input['items'] as $item) {
        $total_amount += $item['price'] * $item['quantity'];
    }
    
    // Generate order number
    $order_number = 'ORD-' . date('Y') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
    
    // Get shipping method
    $shipping_method = $input['shipping_method'] ?? 'Standard Shipping';
    
    // Insert order
    $sql = "INSERT INTO orders (order_number, customer_id, address_id, status, total_amount, shipping_method, order_date, created_at) 
            VALUES (:order_number, :customer_id, :address_id, 'PENDING', :total_amount, :shipping_method, NOW(), NOW())";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_number', $order_number);
    $stmt->bindParam(':customer_id', $customer_id);
    $stmt->bindParam(':address_id', $address_id);
    $stmt->bindParam(':total_amount', $total_amount);
    $stmt->bindParam(':shipping_method', $shipping_method);
    $stmt->execute();
    
    $order_id = $db->lastInsertId();
    
    // Track unique suppliers for notifications
    $notified_suppliers = [];
    
    // Insert order items
    $sql = "INSERT INTO order_item (order_id, product_id, quantity, price) 
            VALUES (:order_id, :product_id, :quantity, :price)";
    $stmt = $db->prepare($sql);
    
    foreach ($input['items'] as $item) {
        // Get product details including supplier
        $getProduct = $db->prepare("SELECT product_name, supplier_id FROM products WHERE product_id = :product_id");
        $getProduct->bindParam(':product_id', $item['product_id']);
        $getProduct->execute();
        $product = $getProduct->fetch(PDO::FETCH_ASSOC);
        
        if (!$product) {
            continue;
        }
        
        // Insert order item
        $stmt->bindParam(':order_id', $order_id);
        $stmt->bindParam(':product_id', $item['product_id']);
        $stmt->bindParam(':quantity', $item['quantity']);
        $stmt->bindParam(':price', $item['price']);
        $stmt->execute();
        
        // Update product stock
        $updateStock = $db->prepare("UPDATE products SET stock_quantity = stock_quantity - :quantity WHERE product_id = :product_id");
        $updateStock->bindParam(':quantity', $item['quantity']);
        $updateStock->bindParam(':product_id', $item['product_id']);
        $updateStock->execute();
        
        // Get supplier user_id for notification (only once per supplier)
        if (!in_array($product['supplier_id'], $notified_suppliers)) {
            $getSupplier = $db->prepare("SELECT user_id FROM supplier WHERE supplier_id = :supplier_id");
            $getSupplier->bindParam(':supplier_id', $product['supplier_id']);
            $getSupplier->execute();
            $supplier = $getSupplier->fetch(PDO::FETCH_ASSOC);
            
            if ($supplier) {
                // Create notification for supplier
                $notifSql = "INSERT INTO notifications (user_id, type, title, message, is_read, created_at) 
                             VALUES (:user_id, 'NEW_ORDER', 'New Order Received', :message, 0, NOW())";
                $notifStmt = $db->prepare($notifSql);
                $message = "New order #{$order_number} has been placed with your products!";
                $notifStmt->bindParam(':user_id', $supplier['user_id']);
                $notifStmt->bindParam(':message', $message);
                $notifStmt->execute();
                
                // Mark this supplier as notified
                $notified_suppliers[] = $product['supplier_id'];
            }
        }
    }
    
    // Create notification for customer
    $notifSql = "INSERT INTO notifications (user_id, type, title, message, is_read, created_at) 
                 VALUES (:user_id, 'ORDER_PLACED', 'Order Placed Successfully', :message, 0, NOW())";
    $notifStmt = $db->prepare($notifSql);
    $message = "Your order #{$order_number} has been placed successfully!";
    $notifStmt->bindParam(':user_id', $user_id);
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
