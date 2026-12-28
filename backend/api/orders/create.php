<?php
// Disable error display and enable error logging
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

// Set JSON content type immediately
header('Content-Type: application/json; charset=UTF-8');

// Global error handler to ensure JSON response
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server error occurred',
        'error' => $errstr,
        'timestamp' => time()
    ]);
    exit;
});

// Global exception handler
set_exception_handler(function($exception) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server exception occurred',
        'error' => $exception->getMessage(),
        'timestamp' => time()
    ]);
    exit;
});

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
    
    if ($payload['role'] !== 'CUSTOMER') {
        Response::error('Only customers can place orders', 403);
    }
    
    $user_id = $payload['user_id'];
    
    // Get input data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        Response::error('Invalid JSON data: ' . json_last_error_msg(), 400);
    }
    
    if (empty($input['items']) || !is_array($input['items'])) {
        Response::error('Order items are required', 400);
    }
    
    // Combine repeated products (e.g. two sizes) and check quantities
    $quantities = [];
    foreach ($input['items'] as $item) {
        $product_id = filter_var($item['product_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 1000]]);
        
        if (!$product_id || !$quantity) {
            Response::error('Each item needs a valid product and quantity', 400);
        }
        
        $quantities[$product_id] = ($quantities[$product_id] ?? 0) + $quantity;
    }
    ksort($quantities); // Same locking order for every request, avoids deadlocks
    
    $db = Database::getInstance()->getConnection();
    
    // Get customer_id from user_id
    $customerSql = "SELECT customer_id FROM customer WHERE user_id = :user_id";
    $customerStmt = $db->prepare($customerSql);
    $customerStmt->bindParam(':user_id', $user_id);
    $customerStmt->execute();
    $customer = $customerStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$customer) {
        // Try to create customer profile if it doesn't exist
        try {
            // Get user details
            $userSql = "SELECT email FROM users WHERE user_id = :user_id";
            $userStmt = $db->prepare($userSql);
            $userStmt->bindParam(':user_id', $user_id);
            $userStmt->execute();
            $userDetails = $userStmt->fetch(PDO::FETCH_ASSOC);
            
            if ($userDetails) {
                // Create customer profile
                $createCustomerSql = "INSERT INTO customer (user_id, full_name, email, phone) 
                                     VALUES (:user_id, :full_name, :email, :phone)";
                $createCustomerStmt = $db->prepare($createCustomerSql);
                $createCustomerStmt->bindParam(':user_id', $user_id);
                $createCustomerStmt->bindValue(':full_name', strstr($userDetails['email'], '@', true));
                $createCustomerStmt->bindParam(':email', $userDetails['email']);
                $createCustomerStmt->bindValue(':phone', '');
                $createCustomerStmt->execute();
                $customer_id = $db->lastInsertId();
            } else {
                Response::error('User not found', 404);
            }
        } catch (Exception $e) {
            error_log("Failed to create customer profile: " . $e->getMessage());
            Response::error('Customer profile not found and could not be created', 404);
        }
    } else {
        $customer_id = $customer['customer_id'];
    }
    
    // Start transaction
    $db->beginTransaction();
    
    // Handle address - either use existing or create new one
    $address_id = null;
    
    if (!empty($input['address_id']) && is_numeric($input['address_id'])) {
        // Use existing address
        $address_id = $input['address_id'];
        
        // Verify address exists and belongs to user
        $verifyAddrSql = "SELECT address_id FROM address WHERE address_id = :address_id AND user_id = :user_id";
        $verifyAddrStmt = $db->prepare($verifyAddrSql);
        $verifyAddrStmt->bindParam(':address_id', $address_id);
        $verifyAddrStmt->bindParam(':user_id', $user_id);
        $verifyAddrStmt->execute();
        
        if (!$verifyAddrStmt->fetch()) {
            $db->rollBack();
            Response::error('Invalid address ID', 400);
        }
    } else if (!empty($input['address'])) {
        // Create new address from provided data
        $addr = $input['address'];
        
        // Validate required address fields
        if (empty($addr['address_line']) || empty($addr['city'])) {
            $db->rollBack();
            Response::error('Address line and city are required', 400);
        }
        
        $addressSql = "INSERT INTO address (user_id, address_line, city, state, postal_code, country, is_default) 
                       VALUES (:user_id, :address_line, :city, :state, :postal_code, :country, 0)";
        $addressStmt = $db->prepare($addressSql);
        $addressStmt->bindParam(':user_id', $user_id);
        $addressStmt->bindParam(':address_line', $addr['address_line']);
        $addressStmt->bindParam(':city', $addr['city']);
        $addressStmt->bindValue(':state', $addr['state'] ?? '');
        $addressStmt->bindValue(':postal_code', $addr['postal_code'] ?? '');
        $addressStmt->bindValue(':country', $addr['country'] ?? 'USA');
        
        if (!$addressStmt->execute()) {
            $db->rollBack();
            Response::error('Failed to create address', 500);
        }
        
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
            
            if (!$addressStmt->execute()) {
                $db->rollBack();
                Response::error('Failed to create default address', 500);
            }
            
            $address_id = $db->lastInsertId();
        }
    }
    
    // Prices come from the database: the ones sent by the browser can be edited
    $products = [];
    $total_amount = 0;
    $getProduct = $db->prepare("SELECT product_id, product_name, price, stock_quantity, supplier_id FROM products
                                WHERE product_id = :product_id AND status = 'ACTIVE' AND approval_status = 'APPROVED'
                                FOR UPDATE");
    
    foreach ($quantities as $product_id => $quantity) {
        $getProduct->execute(['product_id' => $product_id]);
        $product = $getProduct->fetch(PDO::FETCH_ASSOC);
        
        if (!$product) {
            $db->rollBack();
            Response::error('A product in your cart is no longer available', 400);
        }
        
        if ($product['stock_quantity'] < $quantity) {
            $db->rollBack();
            Response::error("Only {$product['stock_quantity']} of \"{$product['product_name']}\" left in stock", 400);
        }
        
        $product['quantity'] = $quantity;
        $products[] = $product;
        $total_amount += $product['price'] * $quantity;
    }
    
    // Same rules as frontend/components/CheckoutPage.tsx
    $subtotal = round($total_amount, 2);
    $shipping = $subtotal > 100 ? 0 : 15;
    $tax = round($subtotal * 0.08, 2);
    $total_amount = round($subtotal + $shipping + $tax, 2);
    
    // Generate order number
    $order_number = 'ORD-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(4)));
    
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
    
    $updateStock = $db->prepare("UPDATE products SET stock_quantity = stock_quantity - :quantity,
                                 sales_count = sales_count + :sold WHERE product_id = :product_id");
    
    foreach ($products as $product) {
        $stmt->execute([
            'order_id' => $order_id,
            'product_id' => $product['product_id'],
            'quantity' => $product['quantity'],
            'price' => $product['price']
        ]);
        
        $updateStock->execute([
            'quantity' => $product['quantity'],
            'sold' => $product['quantity'],
            'product_id' => $product['product_id']
        ]);
        
        // Get supplier user_id for notification (only once per supplier)
        if (!in_array($product['supplier_id'], $notified_suppliers)) {
            $getSupplier = $db->prepare("SELECT user_id FROM supplier WHERE supplier_id = :supplier_id");
            $getSupplier->bindParam(':supplier_id', $product['supplier_id']);
            $getSupplier->execute();
            $supplier = $getSupplier->fetch(PDO::FETCH_ASSOC);
            
            if ($supplier) {
                // Create notification for supplier
                $notifSql = "INSERT INTO notifications (user_id, notification_type, title, message, order_id, is_read, created_at) 
                             VALUES (:user_id, 'ORDER_PLACED', 'New Order Received', :message, :order_id, 0, NOW())";
                $notifStmt = $db->prepare($notifSql);
                $message = "New order #{$order_number} has been placed with your products!";
                $notifStmt->bindParam(':user_id', $supplier['user_id']);
                $notifStmt->bindParam(':message', $message);
                $notifStmt->bindParam(':order_id', $order_id);
                $notifStmt->execute();
                
                error_log("✅ Order notification created for supplier user_id: " . $supplier['user_id']);
                
                // Mark this supplier as notified
                $notified_suppliers[] = $product['supplier_id'];
            }
        }
    }
    
    // Create notification for customer
    $notifSql = "INSERT INTO notifications (user_id, notification_type, title, message, order_id, is_read, created_at) 
                 VALUES (:user_id, 'ORDER_PLACED', 'Order Placed Successfully', :message, :order_id, 0, NOW())";
    $notifStmt = $db->prepare($notifSql);
    $message = "Your order #{$order_number} has been placed successfully!";
    $notifStmt->bindParam(':user_id', $user_id);
    $notifStmt->bindParam(':message', $message);
    $notifStmt->bindParam(':order_id', $order_id);
    $notifStmt->execute();
    
    $db->commit();
    
    Response::success([
        'order_id' => $order_id,
        'order_number' => $order_number,
        'subtotal' => $subtotal,
        'shipping' => $shipping,
        'tax' => $tax,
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
