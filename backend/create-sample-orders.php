<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "╔════════════════════════════════════════════════════════════╗\n";
    echo "║        CREATING SAMPLE ORDERS WITH DIFFERENT STATUSES      ║\n";
    echo "╚════════════════════════════════════════════════════════════╝\n\n";
    
    // Start transaction
    $db->beginTransaction();
    
    // 1. Check if customer exists, if not create one
    echo "📋 Step 1: Checking for test customer...\n";
    $stmt = $db->prepare("SELECT user_id, customer_id FROM users u 
                          INNER JOIN customer c ON u.user_id = c.user_id 
                          WHERE u.email = 'customer@styleup.com'");
    $stmt->execute();
    $customer = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$customer) {
        echo "   Creating test customer...\n";
        
        // Create user account
        $email = 'customer@styleup.com';
        $password = password_hash('customer123', PASSWORD_DEFAULT);
        
        $sql = "INSERT INTO users (email, password, role, status, created_at) 
                VALUES (:email, :password, 'CUSTOMER', 'ACTIVE', NOW())";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':password', $password);
        $stmt->execute();
        $user_id = $db->lastInsertId();
        
        // Create customer record
        $sql = "INSERT INTO customer (full_name, email, phone, user_id) 
                VALUES ('John Customer', :email, '+1234567890', :user_id)";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        $customer_id = $db->lastInsertId();
        
        // Create cart
        $sql = "INSERT INTO cart (customer_id, created_at) VALUES (:customer_id, NOW())";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':customer_id', $customer_id);
        $stmt->execute();
        
        echo "   ✅ Customer created (ID: $customer_id)\n";
    } else {
        $user_id = $customer['user_id'];
        $customer_id = $customer['customer_id'];
        echo "   ✅ Customer already exists (ID: $customer_id)\n";
    }
    
    // 2. Check/Create address
    echo "\n📋 Step 2: Checking for shipping address...\n";
    $stmt = $db->prepare("SELECT address_id FROM address WHERE user_id = :user_id LIMIT 1");
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    $address = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$address) {
        echo "   Creating default address...\n";
        $sql = "INSERT INTO address (address_line, city, state, postal_code, country, is_default, user_id) 
                VALUES ('123 Main Street', 'New York', 'NY', '10001', 'USA', TRUE, :user_id)";
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        $address_id = $db->lastInsertId();
        echo "   ✅ Address created (ID: $address_id)\n";
    } else {
        $address_id = $address['address_id'];
        echo "   ✅ Address already exists (ID: $address_id)\n";
    }
    
    // 3. Get some products
    echo "\n📋 Step 3: Getting products for orders...\n";
    $stmt = $db->query("SELECT product_id, product_name, price, supplier_id FROM products WHERE status = 'ACTIVE' LIMIT 5");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($products) < 3) {
        echo "   ❌ Not enough products in database. Please add products first.\n";
        $db->rollBack();
        exit(1);
    }
    
    echo "   ✅ Found " . count($products) . " products\n";
    
    // 4. Create Order 1 - PENDING
    echo "\n📋 Step 4: Creating PENDING order...\n";
    $order_number_1 = 'ORD-' . date('Ymd') . '-' . strtoupper(substr(md5(uniqid() . '1'), 0, 6));
    $total_1 = floatval($products[0]['price']) * 2;
    
    $sql = "INSERT INTO orders (order_number, customer_id, address_id, total_amount, status, shipping_method, order_date, created_at) 
            VALUES (:order_number, :customer_id, :address_id, :total_amount, 'PENDING', 'Standard Shipping', NOW(), NOW())";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_number', $order_number_1);
    $stmt->bindParam(':customer_id', $customer_id);
    $stmt->bindParam(':address_id', $address_id);
    $stmt->bindParam(':total_amount', $total_1);
    $stmt->execute();
    $order_id_1 = $db->lastInsertId();
    
    // Add order items
    $sql = "INSERT INTO order_item (order_id, product_id, quantity, price) VALUES (:order_id, :product_id, :quantity, :price)";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_id', $order_id_1);
    $stmt->bindParam(':product_id', $products[0]['product_id']);
    $quantity = 2;
    $stmt->bindParam(':quantity', $quantity);
    $stmt->bindParam(':price', $products[0]['price']);
    $stmt->execute();
    
    // Create notification
    $sql = "INSERT INTO notifications (user_id, order_id, product_id, notification_type, message, is_read, created_at) 
            VALUES (:user_id, :order_id, :product_id, 'ORDER_PLACED', :message, FALSE, NOW())";
    $stmt = $db->prepare($sql);
    $message = "Your order #{$order_number_1} has been placed successfully";
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':order_id', $order_id_1);
    $stmt->bindParam(':product_id', $products[0]['product_id']);
    $stmt->bindParam(':message', $message);
    $stmt->execute();
    
    echo "   ✅ Order #$order_number_1 created - Status: PENDING 🟡\n";
    echo "      Product: {$products[0]['product_name']} x 2\n";
    echo "      Total: $" . number_format($total_1, 2) . "\n";
    
    // 5. Create Order 2 - PROCESSING
    echo "\n📋 Step 5: Creating PROCESSING order...\n";
    $order_number_2 = 'ORD-' . date('Ymd') . '-' . strtoupper(substr(md5(uniqid() . '2'), 0, 6));
    $total_2 = floatval($products[1]['price']) * 1;
    
    $sql = "INSERT INTO orders (order_number, customer_id, address_id, total_amount, status, shipping_method, order_date, created_at) 
            VALUES (:order_number, :customer_id, :address_id, :total_amount, 'PROCESSING', 'Express Shipping', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY))";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_number', $order_number_2);
    $stmt->bindParam(':customer_id', $customer_id);
    $stmt->bindParam(':address_id', $address_id);
    $stmt->bindParam(':total_amount', $total_2);
    $stmt->execute();
    $order_id_2 = $db->lastInsertId();
    
    // Add order items
    $sql = "INSERT INTO order_item (order_id, product_id, quantity, price) VALUES (:order_id, :product_id, :quantity, :price)";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_id', $order_id_2);
    $stmt->bindParam(':product_id', $products[1]['product_id']);
    $quantity = 1;
    $stmt->bindParam(':quantity', $quantity);
    $stmt->bindParam(':price', $products[1]['price']);
    $stmt->execute();
    
    // Create notification
    $sql = "INSERT INTO notifications (user_id, order_id, product_id, notification_type, message, is_read, created_at) 
            VALUES (:user_id, :order_id, :product_id, 'ORDER_STATUS_UPDATE', :message, FALSE, DATE_SUB(NOW(), INTERVAL 1 DAY))";
    $stmt = $db->prepare($sql);
    $message = "Your order #{$order_number_2} is now being processed";
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':order_id', $order_id_2);
    $stmt->bindParam(':product_id', $products[1]['product_id']);
    $stmt->bindParam(':message', $message);
    $stmt->execute();
    
    echo "   ✅ Order #$order_number_2 created - Status: PROCESSING 🔵\n";
    echo "      Product: {$products[1]['product_name']} x 1\n";
    echo "      Total: $" . number_format($total_2, 2) . "\n";
    
    // 6. Create Order 3 - SHIPPED
    echo "\n📋 Step 6: Creating SHIPPED order...\n";
    $order_number_3 = 'ORD-' . date('Ymd') . '-' . strtoupper(substr(md5(uniqid() . '3'), 0, 6));
    $total_3 = floatval($products[2]['price']) * 3;
    
    $sql = "INSERT INTO orders (order_number, customer_id, address_id, total_amount, status, shipping_method, order_date, created_at) 
            VALUES (:order_number, :customer_id, :address_id, :total_amount, 'SHIPPED', 'Standard Shipping', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY))";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_number', $order_number_3);
    $stmt->bindParam(':customer_id', $customer_id);
    $stmt->bindParam(':address_id', $address_id);
    $stmt->bindParam(':total_amount', $total_3);
    $stmt->execute();
    $order_id_3 = $db->lastInsertId();
    
    // Add order items
    $sql = "INSERT INTO order_item (order_id, product_id, quantity, price) VALUES (:order_id, :product_id, :quantity, :price)";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_id', $order_id_3);
    $stmt->bindParam(':product_id', $products[2]['product_id']);
    $quantity = 3;
    $stmt->bindParam(':quantity', $quantity);
    $stmt->bindParam(':price', $products[2]['price']);
    $stmt->execute();
    
    // Create notification
    $sql = "INSERT INTO notifications (user_id, order_id, product_id, notification_type, message, is_read, created_at) 
            VALUES (:user_id, :order_id, :product_id, 'ORDER_STATUS_UPDATE', :message, FALSE, DATE_SUB(NOW(), INTERVAL 2 DAY))";
    $stmt = $db->prepare($sql);
    $message = "Your order #{$order_number_3} has been shipped";
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':order_id', $order_id_3);
    $stmt->bindParam(':product_id', $products[2]['product_id']);
    $stmt->bindParam(':message', $message);
    $stmt->execute();
    
    echo "   ✅ Order #$order_number_3 created - Status: SHIPPED 🟣\n";
    echo "      Product: {$products[2]['product_name']} x 3\n";
    echo "      Total: $" . number_format($total_3, 2) . "\n";
    
    // 7. Create Order 4 - DELIVERED
    echo "\n📋 Step 7: Creating DELIVERED order...\n";
    $order_number_4 = 'ORD-' . date('Ymd', strtotime('-5 days')) . '-' . strtoupper(substr(md5(uniqid() . '4'), 0, 6));
    $total_4 = floatval($products[3]['price']) * 1;
    
    $sql = "INSERT INTO orders (order_number, customer_id, address_id, total_amount, status, shipping_method, order_date, created_at) 
            VALUES (:order_number, :customer_id, :address_id, :total_amount, 'DELIVERED', 'Express Shipping', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY))";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_number', $order_number_4);
    $stmt->bindParam(':customer_id', $customer_id);
    $stmt->bindParam(':address_id', $address_id);
    $stmt->bindParam(':total_amount', $total_4);
    $stmt->execute();
    $order_id_4 = $db->lastInsertId();
    
    // Add order items
    $sql = "INSERT INTO order_item (order_id, product_id, quantity, price) VALUES (:order_id, :product_id, :quantity, :price)";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':order_id', $order_id_4);
    $stmt->bindParam(':product_id', $products[3]['product_id']);
    $quantity = 1;
    $stmt->bindParam(':quantity', $quantity);
    $stmt->bindParam(':price', $products[3]['price']);
    $stmt->execute();
    
    // Create notification
    $sql = "INSERT INTO notifications (user_id, order_id, product_id, notification_type, message, is_read, created_at) 
            VALUES (:user_id, :order_id, :product_id, 'ORDER_STATUS_UPDATE', :message, TRUE, DATE_SUB(NOW(), INTERVAL 5 DAY))";
    $stmt = $db->prepare($sql);
    $message = "Your order #{$order_number_4} has been delivered";
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':order_id', $order_id_4);
    $stmt->bindParam(':product_id', $products[3]['product_id']);
    $stmt->bindParam(':message', $message);
    $stmt->execute();
    
    echo "   ✅ Order #$order_number_4 created - Status: DELIVERED 🟢\n";
    echo "      Product: {$products[3]['product_name']} x 1\n";
    echo "      Total: $" . number_format($total_4, 2) . "\n";
    
    $db->commit();
    
    echo "\n╔════════════════════════════════════════════════════════════╗\n";
    echo "║                  ✅ SETUP COMPLETE!                        ║\n";
    echo "╚════════════════════════════════════════════════════════════╝\n\n";
    
    echo "📧 LOGIN CREDENTIALS:\n";
    echo "══════════════════════════════════════════════════════════════\n";
    echo "Email:    customer@styleup.com\n";
    echo "Password: customer123\n";
    echo "Role:     Customer\n";
    echo "URL:      http://localhost:5174/login\n\n";
    
    echo "📦 SAMPLE ORDERS CREATED:\n";
    echo "══════════════════════════════════════════════════════════════\n";
    echo "1. Order #$order_number_1 - PENDING 🟡\n";
    echo "   → Awaiting supplier acceptance\n\n";
    echo "2. Order #$order_number_2 - PROCESSING 🔵\n";
    echo "   → Supplier is preparing the order\n\n";
    echo "3. Order #$order_number_3 - SHIPPED 🟣\n";
    echo "   → Order is in transit\n\n";
    echo "4. Order #$order_number_4 - DELIVERED 🟢\n";
    echo "   → Order completed successfully\n\n";
    
    echo "🎯 WHAT TO DO NEXT:\n";
    echo "══════════════════════════════════════════════════════════════\n";
    echo "1. Login at: http://localhost:5174/login\n";
    echo "2. Go to Profile → Order History\n";
    echo "3. See all 4 orders with different statuses\n";
    echo "4. Click on any order to see details\n";
    echo "5. Check notifications (bell icon)\n\n";
    
    echo "🏪 FOR SUPPLIER VIEW:\n";
    echo "══════════════════════════════════════════════════════════════\n";
    echo "Login as supplier to manage these orders:\n";
    echo "Email:    supplier@styleup.com\n";
    echo "Password: sup12345\n";
    echo "URL:      http://localhost:5174/login\n\n";
    
    echo "✨ All orders are connected to real products in your database!\n";
    echo "✨ Notifications have been created for each order!\n";
    echo "✨ You can now test the complete order flow!\n\n";
    
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    echo "\n❌ Error: " . $e->getMessage() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString() . "\n";
}
?>
