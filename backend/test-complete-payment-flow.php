<?php
/**
 * Complete Payment Flow Integration Test
 * Tests the entire order + payment + payment method flow
 */

header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html>
<head>
    <title>Complete Payment Flow Test</title>
    <style>
        body { font-family: monospace; padding: 20px; background: #1e1e1e; color: #d4d4d4; }
        .success { color: #4ec9b0; }
        .error { color: #f48771; }
        .warning { color: #dcdcaa; }
        .info { color: #9cdcfe; }
        h2 { color: #569cd6; border-bottom: 2px solid #569cd6; padding-bottom: 5px; }
        .test-section { margin: 20px 0; padding: 15px; background: #252526; border-left: 4px solid #007acc; }
        pre { background: #1e1e1e; padding: 10px; border: 1px solid #3e3e3e; overflow-x: auto; }
    </style>
</head>
<body>
    <h1>🧪 Complete Payment Flow Integration Test</h1>
    
    <?php
    require_once 'config/database.php';
    
    $allPassed = true;
    
    try {
        $db = Database::getInstance();
        $conn = $db->getConnection();
        
        echo '<div class="test-section">';
        echo '<h2>✓ Database Connection</h2>';
        echo '<p class="success">Connected successfully!</p>';
        echo '</div>';
        
        // Test 1: Check all required tables exist
        echo '<div class="test-section">';
        echo '<h2>Test 1: Database Tables</h2>';
        
        $required_tables = [
            'customer',
            'orders',
            'order_item',
            'payment_method',
            'payment',
            'products',
            'address'
        ];
        
        $missing_tables = [];
        foreach ($required_tables as $table) {
            $stmt = $conn->query("SHOW TABLES LIKE '$table'");
            if ($stmt->rowCount() === 0) {
                $missing_tables[] = $table;
                $allPassed = false;
            }
        }
        
        if (empty($missing_tables)) {
            echo '<p class="success">✓ All required tables exist</p>';
        } else {
            echo '<p class="error">✗ Missing tables: ' . implode(', ', $missing_tables) . '</p>';
        }
        echo '</div>';
        
        // Test 2: Check foreign key relationships
        echo '<div class="test-section">';
        echo '<h2>Test 2: Foreign Key Relationships</h2>';
        
        $fk_check = $conn->query("
            SELECT 
                TABLE_NAME,
                COLUMN_NAME,
                REFERENCED_TABLE_NAME,
                REFERENCED_COLUMN_NAME
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME IN ('payment', 'payment_method')
            AND REFERENCED_TABLE_NAME IS NOT NULL
        ");
        
        $fks = $fk_check->fetchAll(PDO::FETCH_ASSOC);
        
        if (count($fks) > 0) {
            echo '<p class="success">✓ Foreign keys configured:</p>';
            echo '<ul>';
            foreach ($fks as $fk) {
                echo '<li class="info">' . $fk['TABLE_NAME'] . '.' . $fk['COLUMN_NAME'] . 
                     ' → ' . $fk['REFERENCED_TABLE_NAME'] . '.' . $fk['REFERENCED_COLUMN_NAME'] . '</li>';
            }
            echo '</ul>';
        } else {
            echo '<p class="warning">⚠ No foreign keys found (might need to run schema)</p>';
        }
        echo '</div>';
        
        // Test 3: Check API files exist
        echo '<div class="test-section">';
        echo '<h2>Test 3: API Endpoint Files</h2>';
        
        $api_files = [
            'api/payment-method/save.php',
            'api/payment-method/get-all.php',
            'api/payment-method/delete.php',
            'api/payment-method/set-default.php',
            'api/payment/create.php',
            'api/orders/create.php'
        ];
        
        $missing_files = [];
        foreach ($api_files as $file) {
            if (!file_exists($file)) {
                $missing_files[] = $file;
                $allPassed = false;
            }
        }
        
        if (empty($missing_files)) {
            echo '<p class="success">✓ All API endpoint files exist</p>';
            echo '<ul>';
            foreach ($api_files as $file) {
                echo '<li class="info">' . $file . '</li>';
            }
            echo '</ul>';
        } else {
            echo '<p class="error">✗ Missing files: ' . implode(', ', $missing_files) . '</p>';
        }
        echo '</div>';
        
        // Test 4: Check if we have test data
        echo '<div class="test-section">';
        echo '<h2>Test 4: Test Data Availability</h2>';
        
        $stmt = $conn->query("SELECT COUNT(*) as count FROM customer");
        $customers = $stmt->fetch(PDO::FETCH_ASSOC);
        
        $stmt = $conn->query("SELECT COUNT(*) as count FROM products WHERE approval_status = 'APPROVED'");
        $products = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo '<ul>';
        echo '<li class="info">Customers: ' . $customers['count'] . '</li>';
        echo '<li class="info">Approved Products: ' . $products['count'] . '</li>';
        echo '</ul>';
        
        if ($customers['count'] > 0 && $products['count'] > 0) {
            echo '<p class="success">✓ Test data available</p>';
        } else {
            echo '<p class="warning">⚠ Limited test data (you may need to create test customers/products)</p>';
        }
        echo '</div>';
        
        // Test 5: Simulate complete flow (if we have data)
        if ($customers['count'] > 0 && $products['count'] > 0) {
            echo '<div class="test-section">';
            echo '<h2>Test 5: Simulated Complete Flow</h2>';
            
            try {
                $conn->beginTransaction();
                
                // Get a test customer
                $stmt = $conn->query("SELECT customer_id, user_id FROM customer LIMIT 1");
                $customer = $stmt->fetch(PDO::FETCH_ASSOC);
                
                // Get a test product
                $stmt = $conn->query("SELECT product_id, price FROM products WHERE approval_status = 'APPROVED' LIMIT 1");
                $product = $stmt->fetch(PDO::FETCH_ASSOC);
                
                // Step 1: Create payment method
                echo '<p class="info">Step 1: Creating payment method...</p>';
                $stmt = $conn->prepare("
                    INSERT INTO payment_method 
                    (payment_type, card_holder_name, card_last_four, expiry_date, is_default, customer_id)
                    VALUES ('CREDIT_CARD', 'Test User', '1234', '12/26', TRUE, :customer_id)
                ");
                $stmt->execute(['customer_id' => $customer['customer_id']]);
                $payment_method_id = $conn->lastInsertId();
                echo '<p class="success">✓ Payment method created (ID: ' . $payment_method_id . ')</p>';
                
                // Step 2: Create address
                echo '<p class="info">Step 2: Creating address...</p>';
                $stmt = $conn->prepare("
                    INSERT INTO address 
                    (user_id, address_line, city, state, postal_code, country, is_default)
                    VALUES (:user_id, '123 Test St', 'Test City', 'TS', '12345', 'USA', TRUE)
                ");
                $stmt->execute(['user_id' => $customer['user_id']]);
                $address_id = $conn->lastInsertId();
                echo '<p class="success">✓ Address created (ID: ' . $address_id . ')</p>';
                
                // Step 3: Create order
                echo '<p class="info">Step 3: Creating order...</p>';
                $order_number = 'TEST-' . time();
                $total = $product['price'] * 2;
                
                $stmt = $conn->prepare("
                    INSERT INTO orders 
                    (order_number, customer_id, address_id, status, total_amount, shipping_method)
                    VALUES (:order_number, :customer_id, :address_id, 'PENDING', :total, 'Test Shipping')
                ");
                $stmt->execute([
                    'order_number' => $order_number,
                    'customer_id' => $customer['customer_id'],
                    'address_id' => $address_id,
                    'total' => $total
                ]);
                $order_id = $conn->lastInsertId();
                echo '<p class="success">✓ Order created (ID: ' . $order_id . ', Number: ' . $order_number . ')</p>';
                
                // Step 4: Create order item
                echo '<p class="info">Step 4: Creating order item...</p>';
                $stmt = $conn->prepare("
                    INSERT INTO order_item 
                    (order_id, product_id, quantity, price)
                    VALUES (:order_id, :product_id, 2, :price)
                ");
                $stmt->execute([
                    'order_id' => $order_id,
                    'product_id' => $product['product_id'],
                    'price' => $product['price']
                ]);
                echo '<p class="success">✓ Order item created</p>';
                
                // Step 5: Create payment record
                echo '<p class="info">Step 5: Creating payment record...</p>';
                $stmt = $conn->prepare("
                    INSERT INTO payment 
                    (order_id, payment_method_id, subtotal, payment_status)
                    VALUES (:order_id, :payment_method_id, :subtotal, 'COMPLETED')
                ");
                $stmt->execute([
                    'order_id' => $order_id,
                    'payment_method_id' => $payment_method_id,
                    'subtotal' => $total
                ]);
                $payment_id = $conn->lastInsertId();
                echo '<p class="success">✓ Payment record created (ID: ' . $payment_id . ')</p>';
                
                // Verify the complete chain
                echo '<p class="info">Step 6: Verifying complete chain...</p>';
                $stmt = $conn->prepare("
                    SELECT 
                        o.order_number,
                        o.total_amount,
                        pm.payment_type,
                        pm.card_last_four,
                        p.payment_status,
                        p.subtotal
                    FROM orders o
                    JOIN payment p ON o.order_id = p.order_id
                    JOIN payment_method pm ON p.payment_method_id = pm.payment_method_id
                    WHERE o.order_id = :order_id
                ");
                $stmt->execute(['order_id' => $order_id]);
                $result = $stmt->fetch(PDO::FETCH_ASSOC);
                
                if ($result) {
                    echo '<p class="success">✓ Complete chain verified!</p>';
                    echo '<pre>';
                    echo 'Order Number: ' . $result['order_number'] . "\n";
                    echo 'Total Amount: $' . $result['total_amount'] . "\n";
                    echo 'Payment Type: ' . $result['payment_type'] . "\n";
                    echo 'Card: ****' . $result['card_last_four'] . "\n";
                    echo 'Payment Status: ' . $result['payment_status'] . "\n";
                    echo 'Payment Amount: $' . $result['subtotal'] . "\n";
                    echo '</pre>';
                } else {
                    echo '<p class="error">✗ Could not verify chain</p>';
                    $allPassed = false;
                }
                
                // Cleanup test data
                $conn->rollBack();
                echo '<p class="info">Test data rolled back (cleanup)</p>';
                
            } catch (Exception $e) {
                $conn->rollBack();
                echo '<p class="error">✗ Flow test failed: ' . $e->getMessage() . '</p>';
                $allPassed = false;
            }
            
            echo '</div>';
        }
        
        // Test 6: Check existing payment methods
        echo '<div class="test-section">';
        echo '<h2>Test 6: Existing Payment Methods</h2>';
        
        $stmt = $conn->query("
            SELECT 
                pm.*,
                c.full_name
            FROM payment_method pm
            JOIN customer c ON pm.customer_id = c.customer_id
            LIMIT 5
        ");
        $methods = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        if (count($methods) > 0) {
            echo '<p class="success">Found ' . count($methods) . ' saved payment methods:</p>';
            echo '<table border="1" cellpadding="5" style="border-collapse: collapse; color: #d4d4d4;">';
            echo '<tr><th>ID</th><th>Customer</th><th>Type</th><th>Card</th><th>Expiry</th><th>Default</th></tr>';
            foreach ($methods as $m) {
                echo '<tr>';
                echo '<td>' . $m['payment_method_id'] . '</td>';
                echo '<td>' . htmlspecialchars($m['full_name']) . '</td>';
                echo '<td>' . $m['payment_type'] . '</td>';
                echo '<td>' . ($m['card_last_four'] ? '****' . $m['card_last_four'] : 'N/A') . '</td>';
                echo '<td>' . ($m['expiry_date'] ?? 'N/A') . '</td>';
                echo '<td>' . ($m['is_default'] ? '⭐ Yes' : 'No') . '</td>';
                echo '</tr>';
            }
            echo '</table>';
        } else {
            echo '<p class="info">No payment methods saved yet (normal for new setup)</p>';
        }
        echo '</div>';
        
        // Test 7: Check existing payments
        echo '<div class="test-section">';
        echo '<h2>Test 7: Existing Payment Records</h2>';
        
        $stmt = $conn->query("
            SELECT 
                p.*,
                o.order_number,
                pm.payment_type
            FROM payment p
            LEFT JOIN orders o ON p.order_id = o.order_id
            LEFT JOIN payment_method pm ON p.payment_method_id = pm.payment_method_id
            LIMIT 5
        ");
        $payments = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        if (count($payments) > 0) {
            echo '<p class="success">Found ' . count($payments) . ' payment records:</p>';
            echo '<table border="1" cellpadding="5" style="border-collapse: collapse; color: #d4d4d4;">';
            echo '<tr><th>ID</th><th>Order</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr>';
            foreach ($payments as $p) {
                echo '<tr>';
                echo '<td>' . $p['payment_id'] . '</td>';
                echo '<td>' . ($p['order_number'] ?? 'N/A') . '</td>';
                echo '<td>' . ($p['payment_type'] ?? 'N/A') . '</td>';
                echo '<td>$' . number_format($p['subtotal'], 2) . '</td>';
                echo '<td>' . $p['payment_status'] . '</td>';
                echo '<td>' . $p['created_at'] . '</td>';
                echo '</tr>';
            }
            echo '</table>';
        } else {
            echo '<p class="info">No payment records yet (normal for new setup)</p>';
        }
        echo '</div>';
        
        // Final Summary
        echo '<div class="test-section">';
        echo '<h2>📊 Test Summary</h2>';
        
        if ($allPassed) {
            echo '<h1 class="success">✓ ALL TESTS PASSED!</h1>';
            echo '<p class="success">Your payment system is ready to use!</p>';
            echo '<h3>Next Steps:</h3>';
            echo '<ol>';
            echo '<li>Start your frontend: <code>cd frontend && npm run dev</code></li>';
            echo '<li>Login as a customer</li>';
            echo '<li>Add items to cart and checkout</li>';
            echo '<li>Check the "Save payment method" checkbox</li>';
            echo '<li>Complete the order</li>';
            echo '<li>Checkout again to see your saved card!</li>';
            echo '</ol>';
        } else {
            echo '<h1 class="error">✗ SOME TESTS FAILED</h1>';
            echo '<p class="warning">Please review the errors above and fix them.</p>';
        }
        echo '</div>';
        
    } catch (Exception $e) {
        echo '<div class="test-section">';
        echo '<h2 class="error">✗ Critical Error</h2>';
        echo '<p class="error">' . htmlspecialchars($e->getMessage()) . '</p>';
        echo '<pre>' . htmlspecialchars($e->getTraceAsString()) . '</pre>';
        echo '</div>';
    }
    ?>
    
</body>
</html>
